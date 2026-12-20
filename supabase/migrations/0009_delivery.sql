-- No automatic sends. Expired leases may have sent mail and must be reviewed manually.
alter table public.email_queue add column lease_id uuid;
create function public.claim_delivery() returns table(job uuid,lease uuid,certificate uuid,recipient text)
language plpgsql security definer set search_path='' as $$
begin
  if public.maintenance_active() then return; end if;
  update public.email_queue set status='review',lease_id=null where status='leased' and lease_until<=now();
  return query with next_job as (
    select q.id,r.email from public.email_queue q join public.certificates c on c.id=q.certificate_id
      join public.event_registrations r on r.id=c.registration_id
      where q.status='pending' and q.due_at<=now() and q.attempts<3 and c.revoked_at is null and r.status<>'cancelled'
      order by q.due_at,q.id for update of q skip locked limit 1
  ) update public.email_queue q set status='leased',attempts=attempts+1,lease_id=gen_random_uuid(),lease_until=now()+interval '5 minutes'
    from next_job n where q.id=n.id returning q.id,q.lease_id,q.certificate_id,n.email;
end $$;
create function public.finish_delivery(job uuid,lease uuid,result text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if result not in ('sent','review','retry') then raise exception 'Invalid outcome'; end if;
  update public.email_queue set status=case when result='retry' then case when attempts>=3 then 'failed' else 'pending' end else result end,
    due_at=now()+interval '20 minutes',lease_id=null,lease_until=null
    where id=job and lease_id=lease and status='leased' and lease_until>now();
  if not found then return false; end if;
  insert into public.certificate_deliveries(job_id,outcome) values(job,result);
  return true;
end $$;
revoke all on function public.claim_delivery(),public.finish_delivery(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.claim_delivery(),public.finish_delivery(uuid,uuid,text) to service_role;

create function public.registration_export(target uuid)
returns table(full_name text,email text,institution text,roll_number text,year int,branch text,status text)
language plpgsql security definer set search_path='' as $$
begin
  if not public.has_role('{chapter_lead,technical_lead,department_lead,coordinator}') then raise insufficient_privilege; end if;
  insert into public.audit_logs(actor_id,action,module,record_id,department)
    values(auth.uid(),'export','registrations',target,'events');
  return query select r.full_name,r.email,r.institution,r.roll_number,r.year,r.branch,r.status
    from public.event_registrations r where r.event_id=target and r.status<>'cancelled' order by r.full_name;
end $$;
revoke all on function public.registration_export(uuid) from public,anon;
grant execute on function public.registration_export(uuid) to authenticated;
