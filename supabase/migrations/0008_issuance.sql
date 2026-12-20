-- No public access to template files or queue rows.
create function public.certificate_candidates(target uuid, minimum integer)
returns table(registration uuid, participant text, attended bigint, total bigint, exclusion text)
language plpgsql security definer set search_path='' as $$
begin
  if not (public.is_super() or public.event_access(target,'certificates')) or minimum is null or minimum not between 0 and 100
    then raise insufficient_privilege; end if;
  return query
    select r.id,r.full_name,count(s.id) filter(where a.present),count(s.id),
      case when r.status='cancelled' then 'Cancelled'
        when count(s.id)=0 or count(s.id)<>count(s.finalized_at) then 'Awaiting finalized sessions'
        when bool_or(s.mandatory and not coalesce(a.present,false)) then 'Missed mandatory session'
        when count(s.id) filter(where a.present)*100<count(s.id)*minimum then 'Below attendance threshold'
        else null end
    from public.event_registrations r
    left join public.event_sessions s on s.event_id=r.event_id and not s.cancelled
    left join public.attendance_records a on a.session_id=s.id and a.registration_id=r.id
    where r.event_id=target group by r.id order by r.full_name,r.id;
end $$;

create function public.save_template(target uuid, kind text, path text, layout jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not (public.is_super() or public.event_access(target,'certificates'))
    or split_part(path,'/',1)<>target::text or length(kind) not between 1 and 60
    then raise insufficient_privilege; end if;
  perform 1 from public.events where id=target for update;
  insert into public.certificate_templates(event_id,category,version,object_path,fields)
    select target,kind,coalesce(max(version),0)+1,path,layout from public.certificate_templates where event_id=target and category=kind
    returning id into result;
  insert into public.audit_logs(actor_id,action,module,record_id,department) values(auth.uid(),'template','certificates',result,'events');
  return result;
end $$;

grant select on public.certificate_templates to authenticated;
create policy assigned_templates on public.certificate_templates for select to authenticated using(
  public.is_super() or public.event_access(event_id,'certificates'));

create function public.issue_batch(template uuid, minimum integer, approved uuid[]) returns integer
language plpgsql security definer set search_path='' as $$
declare t public.certificate_templates; e public.events; batch uuid; n int;
begin
  select * into strict t from public.certificate_templates where id=template;
  if not (public.is_super() or public.event_access(t.event_id,'certificates')) or public.maintenance_active()
    then raise insufficient_privilege; end if;
  select * into strict e from public.events where id=t.event_id and cancelled_at is null and status in ('published','archived') for update;
  perform 1 from public.event_sessions where event_id=e.id order by id for update;
  if coalesce(cardinality(approved),0)=0 or exists(select from unnest(approved) ids(id) where not exists(
    select from public.certificate_candidates(e.id,minimum) c where c.registration=ids.id and c.exclusion is null))
    then raise exception 'Refresh eligibility'; end if;
  insert into public.certificate_batches(event_id,template_id,category,eligibility,approved_at)
    values(e.id,t.id,t.category,jsonb_build_object('minimum',minimum),now()) returning id into batch;
  with issued as (
    insert into public.certificates(event_id,registration_id,batch_id,category,revision,snapshot)
      select e.id,c.registration,batch,t.category,
        1+coalesce((select max(revision) from public.certificates where registration_id=c.registration and category=t.category),0),
        jsonb_build_object('name',c.participant,'event',e.title,'category',t.category,'date',to_char(e.starts_at at time zone 'Asia/Kolkata','DD Mon YYYY'))
      from public.certificate_candidates(e.id,minimum) c where c.registration=any(approved) and c.exclusion is null
      on conflict do nothing returning id
  ) insert into public.email_queue(certificate_id,delivery_key) select id,id::text from issued;
  get diagnostics n=row_count;
  if n=0 then delete from public.certificate_batches where id=batch; return 0; end if;
  insert into public.audit_logs(actor_id,action,module,record_id,department,meta)
    values(auth.uid(),'issue','certificates',batch,'events',jsonb_build_object('count',n));
  return n;
end $$;

create function public.revoke_certificate(target uuid, reason text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if not public.is_super() or nullif(trim(reason),'') is null then raise insufficient_privilege; end if;
  update public.certificates set revoked_at=now() where id=target and revoked_at is null;
  if not found then raise exception 'Unavailable'; end if;
  update public.email_queue set status='review' where certificate_id=target and status<>'sent';
  insert into public.audit_logs(actor_id,action,module,record_id,meta)
    values(auth.uid(),'revoke','certificates',target,jsonb_build_object('reason',left(reason,240)));
end $$;
revoke all on function public.certificate_candidates(uuid,integer),public.save_template(uuid,text,text,jsonb),
  public.issue_batch(uuid,integer,uuid[]),public.revoke_certificate(uuid,text) from public,anon;
grant execute on function public.certificate_candidates(uuid,integer),public.save_template(uuid,text,text,jsonb),
  public.issue_batch(uuid,integer,uuid[]),public.revoke_certificate(uuid,text) to authenticated;
