-- Clients cannot bypass capacity, deadlines, credential issuance or cancellation.
revoke insert,update,delete on public.event_registrations from anon,authenticated;
revoke delete on public.events from authenticated;
alter table public.events add column cancelled_at timestamptz, add column revision integer not null default 1,
  add column submitted boolean not null default false;
alter table public.event_passes add column receipt_digest text unique;
create function public.review_event_changes() returns trigger language plpgsql security definer set search_path='' as $$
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
    if not public.has_role('{chapter_lead}') or not old.submitted then raise insufficient_privilege; end if;
    new.submitted:=false;
    insert into public.event_approvals(event_id,reviewer,decision,revision) values(old.id,auth.uid(),'approved',old.revision);
  end if;
  return new;
end $$;
create trigger review_changes before update on public.events for each row execute function public.review_event_changes();
create policy draft_only on public.events as restrictive for insert to authenticated
  with check(status='draft' and cancelled_at is null);
alter table public.events add constraint valid_schedule check(
  (ends_at is null or ends_at>starts_at) and (registration_deadline is null or registration_deadline<=starts_at)
  and (cancellation_deadline is null or cancellation_deadline<=starts_at)) not valid;

create function public.reserve_event(p_event uuid,p_user uuid,p_id uuid,p_person jsonb,p_digest text,p_receipt text,p_answers jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events; q public.registration_questions; answer text; student_year int:=(p_person->>'year')::integer;
begin
  select * into strict e from public.events where id=p_event and status='published' and cancelled_at is null for update;
  if public.maintenance_active() then raise exception 'Paused'; end if;
  if exists(select from public.event_registrations r join public.event_passes p on p.registration_id=r.id
    where r.id=p_id and r.event_id=p_event and r.user_id is not distinct from p_user and p.credential_digest=p_digest
      and p.receipt_digest=p_receipt and r.status='registered' and p.revoked_at is null) then return p_id; end if;
  if clock_timestamp()>=coalesce(e.registration_deadline,e.starts_at) then raise exception 'Closed'; end if;
  if (e.registration_mode='account' and p_user is null) or (e.registration_mode='guest' and p_user is not null)
    or student_year is null or (e.eligible_years is not null and not student_year=any(e.eligible_years))
    then raise exception 'Ineligible'; end if;
  if e.capacity is not null and (select count(*) from public.event_registrations where event_id=p_event and status<>'cancelled')>=e.capacity
    then raise exception 'Full'; end if;
  insert into public.event_registrations(id,event_id,user_id,full_name,email,phone,institution,roll_number,branch,year)
    values(p_id,p_event,p_user,p_person->>'fullName',lower(trim(p_person->>'email')),p_person->>'phone',
      p_person->>'institution',nullif(p_person->>'roll',''),p_person->>'branch',student_year);
  for q in select * from public.registration_questions where event_id=p_event loop
    answer:=nullif(trim(p_answers->>q.id::text),'');
    if (q.required and answer is null) or length(answer)>500 or
      (answer is not null and q.options is not null and not (q.options ? answer)) then raise exception 'Check answers'; end if;
    if answer is not null then
      insert into public.registration_answers(event_id,registration_id,question_id,answer) values(p_event,p_id,q.id,to_jsonb(answer));
    end if;
  end loop;
  insert into public.event_passes(registration_id,credential_digest,receipt_digest) values(p_id,p_digest,p_receipt);
  return p_id;
end $$;

create function public.cancel_reservation(p_id uuid,p_user uuid,p_receipt text) returns void
language plpgsql security definer set search_path='' as $$
declare e public.events; r public.event_registrations;
begin
  select * into strict e from public.events where id=(select event_id from public.event_registrations where id=p_id) for update;
  select * into strict r from public.event_registrations where id=p_id for update;
  if not ((p_user is not null and r.user_id is not distinct from p_user) or
    (r.user_id is null and exists(select from public.event_passes where registration_id=p_id and receipt_digest=p_receipt)))
    then raise insufficient_privilege; end if;
  if r.status='cancelled' then return; end if;
  if r.status<>'registered' or clock_timestamp()>=coalesce(e.cancellation_deadline,e.starts_at) then raise exception 'Closed'; end if;
  update public.event_registrations set status='cancelled' where id=p_id;
  update public.event_passes set revoked_at=now() where registration_id=p_id;
end $$;
revoke all on function public.reserve_event(uuid,uuid,uuid,jsonb,text,text,jsonb),public.cancel_reservation(uuid,uuid,text)
  from public,anon,authenticated;
grant execute on function public.reserve_event(uuid,uuid,uuid,jsonb,text,text,jsonb),public.cancel_reservation(uuid,uuid,text)
  to service_role;

create policy review_questions on public.registration_questions for all to authenticated
  using(public.is_super()) with check(public.is_super());
grant select,insert,delete on public.registration_questions to authenticated;
create function public.guard_questions() returns trigger language plpgsql security definer set search_path='' as $$
declare target uuid:=case when tg_op='DELETE' then old.event_id else new.event_id end;
begin
  update public.events set submitted=false,revision=revision+1 where id=target and status='draft';
  if not found or exists(select from public.event_registrations where event_id=target) then
    raise exception 'Questions are locked'; end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end $$;
create trigger question_guard before insert or delete on public.registration_questions
  for each row execute function public.guard_questions();

create function public.review_event(target uuid, expected integer, decision text) returns void
language plpgsql security definer set search_path='' as $$
declare e public.events;
begin
  if not public.is_super() then raise insufficient_privilege; end if;
  select * into strict e from public.events where id=target and revision=expected and cancelled_at is null for update;
  if decision='submit' and e.status='draft' and not e.submitted then
    update public.events set submitted=true where id=target;
  elsif not public.has_role('{chapter_lead}') then raise insufficient_privilege;
  elsif decision='approve' and e.submitted and e.status='draft' then
    update public.events set status='published' where id=target;
  elsif decision='return' and e.submitted then
    update public.events set submitted=false where id=target;
    insert into public.event_approvals(event_id,reviewer,decision,revision) values(target,auth.uid(),'changes_requested',expected);
  elsif decision='cancel' and e.status='published' then
    update public.events set cancelled_at=now() where id=target;
  elsif decision='archive' and e.status='published' and coalesce(e.ends_at,e.starts_at+interval '3 hours')<now() then
    update public.events set status='archived' where id=target;
  else raise exception 'Invalid transition'; end if;
  insert into public.audit_logs(actor_id,action,module,record_id,department) values(auth.uid(),decision,'events',target,'events');
end $$;
revoke all on function public.review_event(uuid,integer,text) from public,anon;
grant execute on function public.review_event(uuid,integer,text) to authenticated;
