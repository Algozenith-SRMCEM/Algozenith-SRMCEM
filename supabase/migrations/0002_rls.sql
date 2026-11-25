-- Row Level Security. Frontend checks are never trusted; these policies are the real gate.
do $$ declare t text; begin
  foreach t in array array['profiles','admin_roles','events','event_documents','event_registrations','competitions','competition_teams','competition_team_members','competition_results',
    'coding_challenges','learning_paths','learning_modules','learning_topics','learning_resources','student_learning_progress','resource_categories','resources','saved_resources',
    'team_members','mentors','gallery_albums','gallery_media','announcements','blog_posts','success_stories','achievements','membership_applications','projects','project_members',
    'opportunities','newsletter_subscribers','contact_messages','notifications','audit_logs','site_settings','rate_limits'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Staff: viewers read everything; super/content admins write. (Tables that are admin-managed content.)
do $$ declare t text; begin
  foreach t in array array['events','event_documents','competitions','competition_results','coding_challenges','learning_paths','learning_modules','learning_topics','learning_resources',
    'resource_categories','resources','team_members','mentors','gallery_albums','gallery_media','announcements','blog_posts','success_stories','achievements','opportunities','site_settings'] loop
    execute format('create policy "staff read %1$s" on public.%1$I for select to authenticated using (public.is_admin())', t);
    execute format('create policy "staff write %1$s" on public.%1$I for all to authenticated using (public.can_edit()) with check (public.can_edit())', t);
  end loop;
end $$;

-- Public read of published content only
create policy "public events" on public.events for select to anon, authenticated using (status = 'published');
create policy "public event docs" on public.event_documents for select to anon, authenticated using (exists (select 1 from public.events e where e.id = event_id and e.status = 'published'));
create policy "public competitions" on public.competitions for select to anon, authenticated using (status = 'published');
create policy "public results" on public.competition_results for select to anon, authenticated using (published);
create policy "public challenges" on public.coding_challenges for select to anon, authenticated using (status = 'published');
create policy "public paths" on public.learning_paths for select to anon, authenticated using (status = 'published');
create policy "public modules" on public.learning_modules for select to anon, authenticated using (true);
create policy "public topics" on public.learning_topics for select to anon, authenticated using (status = 'published');
create policy "public learning links" on public.learning_resources for select to anon, authenticated using (exists (select 1 from public.learning_topics t where t.id = topic_id and t.status = 'published'));
create policy "public categories" on public.resource_categories for select to anon, authenticated using (true);
create policy "public resources" on public.resources for select to anon, authenticated using (status = 'published');
create policy "public team" on public.team_members for select to anon, authenticated using (status = 'published');
create policy "public mentors" on public.mentors for select to anon, authenticated using (status = 'published');
create policy "public albums" on public.gallery_albums for select to anon, authenticated using (status = 'published');
create policy "public media" on public.gallery_media for select to anon, authenticated using (exists (select 1 from public.gallery_albums a where a.id = album_id and a.status = 'published'));
create policy "public announcements" on public.announcements for select to anon, authenticated using (status = 'published');
create policy "public stories" on public.success_stories for select to anon, authenticated using (status = 'published' and verified);
create policy "public achievements" on public.achievements for select to anon, authenticated using (status = 'published');
create policy "public opportunities" on public.opportunities for select to anon, authenticated using (status = 'open');
create policy "public settings" on public.site_settings for select to anon, authenticated using (true);
create policy "public approved projects" on public.projects for select to anon, authenticated using (status = 'approved');

-- profiles: own row, teammates' names, staff read. No role column exists here, so users cannot escalate.
create or replace function public.shares_team(other uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.competition_team_members a join public.competition_team_members b on a.team_id = b.team_id where a.user_id = auth.uid() and b.user_id = other) $$;
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin() or public.shares_team(id));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- admin_roles: staff can read their own; only super admins manage
create policy "own role read" on public.admin_roles for select to authenticated using (user_id = auth.uid() or public.is_super());
create policy "super manages roles" on public.admin_roles for all to authenticated using (public.is_super()) with check (public.is_super());

-- registrations
create policy "own registrations read" on public.event_registrations for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "register self" on public.event_registrations for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.events e where e.id = event_id and e.status = 'published'
    and now() < coalesce(e.registration_deadline, e.starts_at)));
create policy "cancel own registration" on public.event_registrations for delete to authenticated using (user_id = auth.uid());
create policy "staff manage registrations" on public.event_registrations for update to authenticated using (public.can_edit()) with check (public.can_edit());

-- teams
create or replace function public.is_team_member(p_team uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.competition_team_members where team_id = p_team and user_id = auth.uid()) $$;
create policy "team read" on public.competition_teams for select to authenticated using (leader_id = auth.uid() or public.is_team_member(id) or public.is_admin());
create policy "team create" on public.competition_teams for insert to authenticated with check (leader_id = auth.uid() and status = 'pending');
create policy "team staff manage" on public.competition_teams for update to authenticated using (public.can_edit()) with check (public.can_edit());
create policy "team leader delete" on public.competition_teams for delete to authenticated using (leader_id = auth.uid() or public.can_edit());
create policy "team members read" on public.competition_team_members for select to authenticated using (user_id = auth.uid() or public.is_team_member(team_id) or public.is_admin());
create policy "leader adds self" on public.competition_team_members for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.competition_teams t where t.id = team_id and t.leader_id = auth.uid()));
create policy "team members staff" on public.competition_team_members for all to authenticated using (public.can_edit()) with check (public.can_edit());

-- learning progress and saved resources: strictly own rows
create policy "own progress" on public.student_learning_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "staff read progress" on public.student_learning_progress for select to authenticated using (public.is_admin());
create policy "own saved" on public.saved_resources for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- membership, messages, newsletter: no anonymous access at all. Public forms go through server actions using the service role after validation and rate limiting.
create policy "staff read applications" on public.membership_applications for select to authenticated using (public.is_admin());
create policy "staff update applications" on public.membership_applications for update to authenticated using (public.can_edit()) with check (public.can_edit());
create policy "staff delete applications" on public.membership_applications for delete to authenticated using (public.is_super());
create policy "staff read messages" on public.contact_messages for select to authenticated using (public.is_admin());
create policy "staff update messages" on public.contact_messages for update to authenticated using (public.can_edit()) with check (public.can_edit());
create policy "staff delete messages" on public.contact_messages for delete to authenticated using (public.can_edit());
create policy "staff read subscribers" on public.newsletter_subscribers for select to authenticated using (public.is_admin());
create policy "staff delete subscribers" on public.newsletter_subscribers for delete to authenticated using (public.can_edit());

-- projects: students submit pending projects, see their own; staff moderate
create policy "own projects read" on public.projects for select to authenticated using (submitted_by = auth.uid() or public.is_admin());
create policy "submit project" on public.projects for insert to authenticated with check (submitted_by = auth.uid() and status = 'pending' and featured = false);
create policy "staff moderate projects" on public.projects for update to authenticated using (public.can_edit()) with check (public.can_edit());
create policy "staff delete projects" on public.projects for delete to authenticated using (public.can_edit());
create policy "own project members" on public.project_members for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "owner adds self" on public.project_members for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.projects p where p.id = project_id and p.submitted_by = auth.uid()));

-- notifications and audit
create policy "staff notifications read" on public.notifications for select to authenticated using ((user_id is null and public.is_admin()) or user_id = auth.uid());
create policy "staff notifications update" on public.notifications for update to authenticated using ((user_id is null and public.is_admin()) or user_id = auth.uid());
create policy "staff audit read" on public.audit_logs for select to authenticated using (public.is_admin());
create policy "staff audit insert" on public.audit_logs for insert to authenticated with check (public.is_admin() and actor_id = auth.uid());
-- rate_limits: no policies, so only the service role (bypasses RLS) can touch it.

-- ---------- storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-media', 'public-media', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('resource-files', 'resource-files', false, 20971520, array['application/pdf','application/msword','application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;
create policy "public media staff upload" on storage.objects for insert to authenticated with check (bucket_id in ('public-media','resource-files') and public.can_edit());
create policy "public media staff update" on storage.objects for update to authenticated using (bucket_id in ('public-media','resource-files') and public.can_edit());
create policy "public media staff delete" on storage.objects for delete to authenticated using (bucket_id in ('public-media','resource-files') and public.can_edit());
create policy "resource files staff read" on storage.objects for select to authenticated using (bucket_id = 'resource-files' and public.is_admin());
-- public-media is a public bucket, so its objects are served by URL without a select policy.
