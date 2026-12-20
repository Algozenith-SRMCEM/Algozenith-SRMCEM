grant select(id,event_id,title,opens_at,closes_at,mandatory,cancelled,finalized_at) on public.event_sessions to authenticated;
create policy operator_sessions on public.event_sessions for select to authenticated using (
  public.is_super() or public.event_access(event_id,'scan') or public.event_access(event_id,'attendance')
  or public.event_access(event_id,'certificates'));
grant select on public.event_permissions to authenticated;
create policy grant_review on public.event_permissions for select to authenticated using(public.is_super());

create function public.grant_operation(target uuid,assignment uuid,capability text,expiry timestamptz)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_super() or not exists(select from public.role_assignments where id=assignment
    and revoked_at is null and (role<>'volunteer' or capability='scan')) then raise insufficient_privilege; end if;
  if expiry is null then
    delete from public.event_permissions where event_id=target and assignment_id=assignment and action=capability;
  else
    if expiry<=now() then raise exception 'Expired grant'; end if;
    insert into public.event_permissions values(assignment,target,capability,expiry)
      on conflict(assignment_id,event_id,action) do update set expires_at=excluded.expires_at;
  end if;
  insert into public.audit_logs(actor_id,action,module,record_id,department)
    values(auth.uid(),case when expiry is null then 'withdraw' else 'grant' end,'event_permissions',target,'events');
end $$;

create function public.open_session(target uuid,session_key uuid,label text,starts timestamptz,ends timestamptz,required boolean,qr text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_super() or trim(label)='' or not exists(select from public.events where id=target and status='published'
    and cancelled_at is null) then raise insufficient_privilege; end if;
  insert into public.event_sessions(id,event_id,title,opens_at,closes_at,mandatory,qr_digest)
    values(session_key,target,label,starts,ends,required,qr);
  insert into public.audit_logs(actor_id,action,module,record_id,department) values(auth.uid(),'create','sessions',session_key,'events');
end $$;

create function public.record_presence(session_key uuid,method text,proof text,registration uuid default null,
  value boolean default true,reason text default null)
returns text language plpgsql security definer set search_path='' as $$
declare s public.event_sessions; rid uuid; prior public.attendance_records;
begin
  if public.maintenance_active() and not public.is_super() then raise insufficient_privilege; end if;
  select * into strict s from public.event_sessions where id=session_key and not cancelled for update;
  if not exists(select from public.events where id=s.event_id and status='published' and cancelled_at is null)
    then raise exception 'Unavailable'; end if;
  if method in ('scan','self') then
    if s.finalized_at is not null or clock_timestamp()<s.opens_at or clock_timestamp()>=s.closes_at then return 'closed'; end if;
    if method='scan' then
      if not (public.is_super() or public.event_access(s.event_id,'scan')) then raise insufficient_privilege; end if;
      select registration_id into rid from public.event_passes where credential_digest=proof and revoked_at is null;
    elsif proof is not null and proof=s.qr_digest then
      select id into rid from public.event_registrations where user_id=auth.uid() and event_id=s.event_id and status<>'cancelled';
    end if;
    value:=true;
  elsif method in ('manual','xlsx','sheets') then
    if not (public.is_super() or public.event_access(s.event_id,'attendance')) then raise insufficient_privilege; end if;
    if s.finalized_at is not null and method<>'manual' then return 'closed'; end if;
    rid:=registration;
  else raise insufficient_privilege; end if;
  if not exists(select from public.event_registrations where id=rid and event_id=s.event_id and status<>'cancelled' for update)
    then return 'invalid'; end if;
  select * into prior from public.attendance_records where registration_id=rid and session_id=s.id;
  if found then
    if prior.present=value or method in ('scan','self') then return 'duplicate'; end if;
    if method<>'manual' or nullif(trim(reason),'') is null then return 'conflict'; end if;
    insert into public.attendance_corrections(record_id,actor_id,previous,replacement,reason)
      values(prior.id,auth.uid(),prior.present,value,reason);
    update public.attendance_records set present=value,recorded_by=auth.uid(),recorded_at=now(),source='manual' where id=prior.id;
    return 'corrected';
  end if;
  if s.finalized_at is not null then return 'closed'; end if;
  insert into public.attendance_records(event_id,session_id,registration_id,present,source,recorded_by)
    values(s.event_id,s.id,rid,value,method,auth.uid());
  return 'recorded';
end $$;

create function public.finalize_session(session_key uuid) returns void
language plpgsql security definer set search_path='' as $$
declare s public.event_sessions;
begin
  select * into strict s from public.event_sessions where id=session_key and finalized_at is null and not cancelled for update;
  if not (public.is_super() or public.event_access(s.event_id,'attendance')) then raise insufficient_privilege; end if;
  if now()<s.closes_at then raise exception 'Still open'; end if;
  insert into public.attendance_records(event_id,session_id,registration_id,present,source,recorded_by)
    select s.event_id,s.id,id,false,'manual',auth.uid() from public.event_registrations
      where event_id=s.event_id and status<>'cancelled' on conflict do nothing;
  update public.event_sessions set finalized_at=now() where id=session_key;
  insert into public.audit_logs(actor_id,action,module,record_id,department) values(auth.uid(),'finalize','sessions',s.id,'events');
end $$;

create function public.apply_register(session_key uuid,entries jsonb,checksum text,method text) returns integer
language plpgsql security definer set search_path='' as $$
declare s public.event_sessions; item jsonb; result text; total integer:=0;
begin
  select * into strict s from public.event_sessions where id=session_key and not cancelled and finalized_at is null for update;
  if not (public.is_super() or public.event_access(s.event_id,'attendance')) or method not in ('xlsx','sheets')
    or jsonb_array_length(entries)>1000 then raise insufficient_privilege; end if;
  insert into public.attendance_imports(session_id,fingerprint,source) values(session_key,checksum,method) on conflict do nothing;
  if not found then return 0; end if;
  for item in select * from jsonb_array_elements(entries) loop
    result:=public.record_presence(session_key,method,null,(item->>'id')::uuid,(item->>'present')::boolean);
    if result='recorded' then total:=total+1;
    elsif result<>'duplicate' then raise exception 'Import conflict'; end if;
  end loop;
  insert into public.audit_logs(actor_id,action,module,record_id,department) values(auth.uid(),'import','attendance',s.id,'events');
  return total;
end $$;
revoke all on function public.grant_operation(uuid,uuid,text,timestamptz),
  public.open_session(uuid,uuid,text,timestamptz,timestamptz,boolean,text),
  public.record_presence(uuid,text,text,uuid,boolean,text),public.finalize_session(uuid),
  public.apply_register(uuid,jsonb,text,text) from public,anon;
grant execute on function public.grant_operation(uuid,uuid,text,timestamptz),
  public.open_session(uuid,uuid,text,timestamptz,timestamptz,boolean,text),
  public.record_presence(uuid,text,text,uuid,boolean,text),public.finalize_session(uuid),
  public.apply_register(uuid,jsonb,text,text) to authenticated;
