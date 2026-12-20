-- Keep display analytics aggregate, restricted to the two Super Admins.
create function public.chapter_totals() returns table(events bigint, registrations bigint, present bigint)
language plpgsql stable security definer set search_path='' as $$
begin
  if not public.is_super() then raise insufficient_privilege; end if;
  return query select count(distinct e.id), count(distinct r.id),
    count(distinct r.id) filter (where exists(select from public.attendance_records a
      join public.event_sessions s on s.id=a.session_id
      where a.registration_id=r.id and a.present and s.finalized_at is not null and not s.cancelled))
    from public.events e left join public.event_registrations r on e.id=r.event_id and r.status<>'cancelled'
    where not e.is_demo and e.cancelled_at is null and e.status in ('published','archived');
end $$;
revoke all on function public.chapter_totals() from public,anon;
grant execute on function public.chapter_totals() to authenticated;

-- A removed album cannot gain new dependents before expiry.
create function public.require_live_album() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform 1 from public.gallery_albums where id=new.album_id for update;
  if not public.editorial_visible('gallery_albums',new.album_id) then raise exception 'Restore album first'; end if;
  return new;
end $$;
create trigger live_album before insert or update of album_id on public.gallery_media
  for each row execute function public.require_live_album();

-- Staff can only change the read state of notifications through the client API.
revoke update on public.notifications from authenticated;
grant update(read) on public.notifications to authenticated;
create index attendance_by_registration on public.attendance_records(registration_id);
create index sessions_by_event on public.event_sessions(event_id);
create index registrations_by_event_status on public.event_registrations(event_id,status);

-- Access to links stays restricted to confirmed participants.
drop policy read_meeting on public.event_meetings;
create policy read_meeting on public.event_meetings for select to authenticated using (
  public.is_super() or exists(select from public.event_registrations r join public.events e on e.id=r.event_id
    where r.event_id=event_meetings.event_id and r.user_id=auth.uid() and r.status<>'cancelled'
      and e.status='published' and e.cancelled_at is null));
grant insert,update,delete on public.event_meetings to authenticated;
create policy meeting_editor on public.event_meetings for all to authenticated
  using(public.is_super()) with check(public.is_super());

-- A claimed guest receipt stops authorizing guest cancellation. Never claim by email alone.
create function public.claim_guest_registration(target uuid, receipt text) returns void
language plpgsql security definer set search_path='' as $$
declare identity_email text;
begin
  select lower(u.email) into strict identity_email from auth.users u join auth.identities g on g.user_id=u.id
    where u.id=auth.uid() and u.email_confirmed_at is not null and g.provider='google'
      and g.identity_data->>'email_verified'='true' and lower(g.identity_data->>'email')=lower(u.email);
  update public.event_registrations r set user_id=auth.uid()
    where r.id=target and lower(trim(r.email))=identity_email and r.user_id is null and r.status<>'cancelled'
    and exists(select from public.event_passes p where p.registration_id=r.id and p.receipt_digest=receipt and p.revoked_at is null);
  if not found then raise insufficient_privilege; end if;
  update public.event_passes set receipt_digest=null where registration_id=target;
end $$;
revoke all on function public.claim_guest_registration(uuid,text) from public,anon;
grant execute on function public.claim_guest_registration(uuid,text) to authenticated;

-- Student session titles and totals exclude cancelled sessions and other users.
create function public.my_attendance() returns table(
  registration uuid,session_name text,marked boolean,recorded timestamptz,finalized boolean
) language sql stable security definer set search_path='' as $$
  select r.id,s.title,a.present,a.recorded_at,s.finalized_at is not null
  from public.event_registrations r join public.attendance_records a on a.registration_id=r.id
    join public.event_sessions s on s.id=a.session_id
  where r.user_id=auth.uid() and r.status<>'cancelled' and not s.cancelled order by a.recorded_at desc
$$;
revoke all on function public.my_attendance() from public,anon;
grant execute on function public.my_attendance() to authenticated;
