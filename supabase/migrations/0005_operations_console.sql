-- Editorial rows stay in place so links and saved resources survive restoration.
create table public.editorial_bin (
  source_table text not null, record_id uuid not null, label text not null,
  removed_at timestamptz not null default now(), primary key(source_table,record_id)
);
alter table public.editorial_bin enable row level security;
revoke all on public.editorial_bin from anon,authenticated;
grant select on public.editorial_bin to authenticated;
create policy bin_review on public.editorial_bin for select to authenticated
  using (public.is_super() and removed_at > now()-interval '30 days');

create function public.editorial_visible(source text, target uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select not exists(select from public.editorial_bin where source_table=source and record_id=target)
$$;
revoke all on function public.editorial_visible(text,uuid) from public;
grant execute on function public.editorial_visible(text,uuid) to anon,authenticated;

do $$ declare t text; begin
  foreach t in array array['announcements','resources','mentors','achievements','success_stories',
    'opportunities','gallery_media','gallery_albums','team_members'] loop
    execute format('create policy visible_content on public.%I as restrictive for all to anon,authenticated
      using (public.editorial_visible(%L,id)) with check (public.editorial_visible(%L,id))',t,t,t);
    execute format('revoke delete on public.%I from authenticated',t);
  end loop;
end $$;
create policy visible_album on public.gallery_media as restrictive for select to anon,authenticated
  using (public.editorial_visible('gallery_albums',album_id));

create function public.manage_editorial(source text, target uuid, operation text) returns void
language plpgsql security definer set search_path='' as $$
declare scope text; item jsonb; removed timestamptz;
begin
  select department into strict scope from (values
    ('announcements','creative'),('resources','technical'),('mentors','pr'),('achievements','creative'),
    ('gallery_media','photography'),('gallery_albums','photography'),('success_stories',null),
    ('opportunities',null),('team_members',null)) as allowed(name,department) where name=source;
  if not public.is_super() and (operation is distinct from 'remove' or scope is null
    or not public.has_role('{department_lead,coordinator}',scope)) then raise insufficient_privilege; end if;
  execute format('select to_jsonb(r) from public.%I r where id=$1 for update',source) into strict item using target;
  if operation='remove' then
    if source='gallery_albums' and exists(select from public.gallery_media where album_id=target) then raise exception 'Move photos first'; end if;
    insert into public.editorial_bin(source_table,record_id,label)
      values(source,target,left(coalesce(item->>'title',item->>'full_name',item->>'name',item->>'caption',source),120));
  else
    select removed_at into strict removed from public.editorial_bin where source_table=source and record_id=target for update;
    if operation='restore' and removed>now()-interval '30 days' then
      -- Restores the row with its original publication state.
      delete from public.editorial_bin where source_table=source and record_id=target;
    elsif operation='purge' and removed<=now()-interval '30 days' then
      if source='gallery_albums' and exists(select from public.gallery_media where album_id=target) then
        raise exception 'Remove dependent photos first';
      end if;
      execute format('delete from public.%I where id=$1',source) using target;
      delete from public.editorial_bin where source_table=source and record_id=target;
    else raise exception 'Invalid operation or expired restore window'; end if;
  end if;
  insert into public.audit_logs(actor_id,action,module,record_id,department) values(auth.uid(),operation,source,target,scope);
end $$;
revoke all on function public.manage_editorial(text,uuid,text) from public,anon;
grant execute on function public.manage_editorial(text,uuid,text) to authenticated;

-- Serialize leadership changes and recheck authority after waiting for concurrent changes.
create or replace function public.revoke_organizer(target uuid, pending boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(785421);
  if not public.is_super() then raise insufficient_privilege; end if;
  if pending then
    update public.admin_invitations set revoked_at=now() where id=target and accepted_at is null and revoked_at is null;
  else
    update public.role_assignments set revoked_at=now() where id=target and user_id<>auth.uid() and revoked_at is null;
  end if;
  if not found then raise exception 'No revocable assignment'; end if;
  insert into public.audit_logs(actor_id,action,module,record_id) values(auth.uid(),'revoke','users',target);
end $$;

create function public.transfer_lead(target uuid, successor uuid) returns void
language plpgsql security definer set search_path='' as $$
declare outgoing public.role_assignments; year_id integer;
begin
  perform pg_advisory_xact_lock(785421);
  if not public.is_super() then raise insufficient_privilege; end if;
  select * into strict outgoing from public.role_assignments where id=target and revoked_at is null
    and role in ('chapter_lead','technical_lead','department_lead') for update;
  if successor=outgoing.user_id or not exists(
    select from auth.users u join auth.identities g on g.user_id=u.id and g.provider='google'
    where u.id=successor and u.email_confirmed_at is not null
      and lower(g.identity_data->>'email')=lower(u.email) and g.identity_data->>'email_verified'='true'
  ) then raise exception 'Select a different verified successor'; end if;
  select start_year into strict year_id from public.academic_years where is_current;
  update public.role_assignments set revoked_at=now() where id=target;
  insert into public.role_assignments(user_id,role,department,term)
    values(successor,outgoing.role,outgoing.department,year_id);
  insert into public.audit_logs(actor_id,action,module,record_id,department)
    values(auth.uid(),'handover','users',target,outgoing.department);
end $$;
revoke all on function public.transfer_lead(uuid,uuid) from public,anon;
grant execute on function public.transfer_lead(uuid,uuid) to authenticated;

create function public.maintenance_active() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select from public.site_settings where key='maintenance' and value='true')
$$;
create function public.check_public_write() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if public.maintenance_active() and not public.is_super() then
    raise exception 'Site under maintenance' using errcode='42501';
  end if;
  return null;
end $$;
revoke all on function public.check_public_write() from public,anon,authenticated;
do $$ declare t text; begin
  foreach t in array array['contact_messages','membership_applications','newsletter_subscribers',
    'event_registrations','competition_teams','competition_team_members','projects','project_members','saved_resources'] loop
    execute format('create trigger maintenance_guard before insert or update on public.%I
      for each statement execute function public.check_public_write()',t);
  end loop;
end $$;
create function public.set_maintenance(enabled boolean, message text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if not public.is_super() then raise insufficient_privilege; end if;
  insert into public.site_settings(key,value) values('maintenance',enabled::text),('maintenance_message',left(trim(message),240))
    on conflict(key) do update set value=excluded.value,updated_at=now();
  insert into public.audit_logs(actor_id,action,module) values(auth.uid(),case when enabled then 'pause' else 'resume' end,'settings');
end $$;
revoke all on function public.set_maintenance(boolean,text) from public,anon;
grant execute on function public.set_maintenance(boolean,text) to authenticated;

create function public.purge_expired_content() returns integer
language plpgsql security definer set search_path='' as $$
declare item record; total integer:=0;
begin
  if not public.is_super() then raise insufficient_privilege; end if;
  perform pg_advisory_xact_lock(785422);
  for item in select * from public.editorial_bin where removed_at<=now()-interval '30 days'
    order by (source_table='gallery_albums') loop
    perform public.manage_editorial(item.source_table,item.record_id,'purge');
    total:=total+1;
  end loop;
  return total;
end $$;
revoke all on function public.purge_expired_content() from public,anon;
grant execute on function public.purge_expired_content() to authenticated;

create function public.advance_year(expected integer) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(785421);
  if not public.is_super() then raise insufficient_privilege; end if;
  update public.academic_years set is_current=false where start_year=expected and is_current;
  if not found then raise exception 'Check current term'; end if;
  insert into public.academic_years values(expected+1,true)
    on conflict(start_year) do update set is_current=true;
  update public.admin_invitations set revoked_at=now() where term=expected and accepted_at is null and revoked_at is null;
  update public.team_members set is_alumni=true where term=expected and not is_alumni;
  insert into public.audit_logs(actor_id,action,module) values(auth.uid(),'advance_year','users');
end $$;
revoke all on function public.advance_year(integer) from public,anon;
grant execute on function public.advance_year(integer) to authenticated;
