-- Apply after 0010. Retain existing function grants and restrict direct table writes.
begin;
create or replace function public.review_event_changes() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if old.cancelled_at is not null then raise exception 'Cancelled event'; end if;
  if new.ends_at<=new.starts_at or new.registration_deadline>new.starts_at or new.cancellation_deadline>new.starts_at then
    raise exception 'Invalid schedule'; end if;
  if new.capacity < public.event_registration_count(old.id) then raise exception 'Seats already allocated'; end if;
  if (new.starts_at,new.ends_at,new.venue,new.eligibility,new.eligible_years,new.registration_mode,new.capacity,
      new.registration_deadline,new.cancellation_deadline,new.title) is distinct from
     (old.starts_at,old.ends_at,old.venue,old.eligibility,old.eligible_years,old.registration_mode,old.capacity,
      old.registration_deadline,old.cancellation_deadline,old.title) then
    new.revision:=old.revision+1; new.status:='draft'; new.submitted:=false;
  end if;
  if new.cancelled_at is not null then
    if old.status<>'published' or not public.has_role('{chapter_lead}') then raise insufficient_privilege; end if;
    new.status:='published'; new.cancelled_at:=now();
    update public.event_passes set revoked_at=now() where revoked_at is null and registration_id in
      (select id from public.event_registrations where event_id=old.id);
    update public.event_registrations set status='cancelled' where event_id=old.id and status='registered';
    update public.event_sessions set cancelled=true where event_id=old.id and finalized_at is null;
  elsif new.status='published' and old.status<>'published' then
    if not public.is_super() or not old.submitted or old.status<>'draft' then raise insufficient_privilege; end if;
    new.submitted:=false;
    insert into public.event_approvals(event_id,reviewer,decision,revision) values(old.id,auth.uid(),'approved',old.revision);
  end if;
  return new;
end $$;
create or replace function public.review_event(target uuid, expected integer, decision text) returns void
language plpgsql security definer set search_path='' as $$
declare e public.events;
begin
  if not public.is_super() then raise insufficient_privilege; end if;
  e := (select ev from public.events ev where ev.id=target and ev.revision=expected and ev.cancelled_at is null for update);
  if e.id is null then raise no_data_found; end if;
  if decision='submit' and e.status='draft' and not e.submitted then
    update public.events set submitted=true where id=target;
  elsif decision in ('cancel','archive') and not public.has_role('{chapter_lead}') then raise insufficient_privilege;
  elsif decision='approve' and e.submitted and e.status='draft' then
    update public.events set status='published' where id=target;
  elsif decision='return' and e.status='draft' and e.submitted then
    update public.events set submitted=false where id=target;
    insert into public.event_approvals(event_id,reviewer,decision,revision) values(target,auth.uid(),'changes_requested',expected);
  elsif decision='cancel' and e.status='published' then
    update public.events set cancelled_at=now() where id=target;
  elsif decision='archive' and e.status='published' and coalesce(e.ends_at,e.starts_at+interval '3 hours')<now() then
    update public.events set status='archived' where id=target;
  else raise exception 'Invalid transition'; end if;
  insert into public.audit_logs(actor_id,action,module,record_id,department) values(auth.uid(),decision,'events',target,'events');
end $$;
commit;
