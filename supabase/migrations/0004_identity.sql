-- Apply after D1. Never derive authority from user-editable metadata.
create function public.invite_organizer(target text, position_name public.chapter_role, team text)
returns void language plpgsql security definer set search_path='' as $$
declare term_id integer;
begin
  if not public.is_super() then raise insufficient_privilege; end if;
  if (position_name='chapter_lead' and team<>'leadership')
    or (position_name='technical_lead' and team<>'technical')
    or (position_name='department_lead' and team not in ('events','pr','creative'))
    or trim(target) !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    then raise exception 'Invalid invitation'; end if;
  select start_year into strict term_id from public.academic_years where is_current;
  insert into public.admin_invitations(email,role,department,term,invited_by)
    values(lower(trim(target)),position_name,team,term_id,auth.uid());
  insert into public.audit_logs(actor_id,action,module,department) values(auth.uid(),'invite','users',team);
end $$;

create function public.accept_chapter_invitation() returns boolean
language plpgsql security definer set search_path='' as $$
declare invitation public.admin_invitations;
begin
  select i.* into invitation from public.admin_invitations i
    join auth.users u on u.id=auth.uid() and lower(u.email)=i.email
    join auth.identities g on g.user_id=u.id and g.provider='google'
    join public.academic_years y on y.start_year=i.term and y.is_current
    where u.email_confirmed_at is not null and lower(g.identity_data->>'email')=i.email
      and g.identity_data->>'email_verified'='true'
      and i.accepted_at is null and i.revoked_at is null
    for update of i;
  if not found then return false; end if;
  insert into public.role_assignments(user_id,role,department,term)
    values(auth.uid(),invitation.role,invitation.department,invitation.term);
  update public.admin_invitations set accepted_at=now() where id=invitation.id;
  insert into public.audit_logs(actor_id,action,module,department,record_id)
    values(auth.uid(),'accept','users',invitation.department,invitation.id);
  return true;
end $$;

create function public.revoke_organizer(target uuid, pending boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
  if not public.is_super() then raise insufficient_privilege; end if;
  if pending then
    update public.admin_invitations set revoked_at=now()
      where id=target and accepted_at is null and revoked_at is null;
  else
    update public.role_assignments set revoked_at=now()
      where id=target and user_id<>auth.uid() and revoked_at is null;
  end if;
  if not found then raise exception 'No revocable assignment'; end if;
  insert into public.audit_logs(actor_id,action,module,record_id) values(auth.uid(),'revoke','users',target);
end $$;

-- Active organizers must hand over before deleting. Prevent accidental team deletion.
create function public.guard_account_removal() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if exists(select from public.role_assignments where user_id=old.id and revoked_at is null)
    or exists(select from public.competition_teams where leader_id=old.id) then
    raise exception 'Transfer active responsibilities before deletion';
  end if;
  delete from public.admin_invitations where email=lower(old.email);
  return old;
end $$;
create trigger guard_chapter_account before delete on auth.users
  for each row execute function public.guard_account_removal();

revoke all on function public.accept_chapter_invitation(),public.invite_organizer(text,public.chapter_role,text),
  public.revoke_organizer(uuid,boolean),public.guard_account_removal() from public,anon,authenticated;
grant execute on function public.accept_chapter_invitation(),public.invite_organizer(text,public.chapter_role,text),
  public.revoke_organizer(uuid,boolean) to authenticated;

-- Admin uploads use table-name prefixes and random filenames.
create policy department_upload on storage.objects for insert to authenticated with check (
  (bucket_id='resource-files' and split_part(name,'/',1)='resources'
    and public.has_role('{department_lead,coordinator}','technical'))
  or (bucket_id='public-media' and case split_part(name,'/',1)
    when 'gallery_albums' then public.has_role('{department_lead,coordinator}','photography')
    when 'gallery_media' then public.has_role('{department_lead,coordinator}','photography')
    when 'mentors' then public.has_role('{department_lead,coordinator}','pr')
    when 'announcements' then public.has_role('{department_lead,coordinator}','creative')
    when 'achievements' then public.has_role('{department_lead,coordinator}','creative')
    else false end)
);

-- Record scoped writes inside their transaction. Never copy personal fields into logs.
create function public.log_department_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is not null and not public.is_super() then
    insert into public.audit_logs(actor_id,action,module,record_id,department)
      values(auth.uid(),lower(tg_op),tg_table_name,case when tg_op='DELETE' then old.id else new.id end,tg_argv[0]);
  end if;
  return null;
end $$;
revoke all on function public.log_department_change() from public,anon,authenticated;
do $$ declare t text; scope text; begin
  for t,scope in select * from (values
    ('resources','technical'),('resource_categories','technical'),('gallery_media','photography'),
    ('gallery_albums','photography'),('announcements','creative'),('achievements','creative'),('mentors','pr')
  ) as owned(table_name,department) loop
    execute format('create trigger department_change after insert or update or delete on public.%I
      for each row execute function public.log_department_change(%L)',t,scope);
  end loop;
end $$;
