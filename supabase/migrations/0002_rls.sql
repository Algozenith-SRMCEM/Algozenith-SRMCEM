-- Row Level Security. Frontend checks are never trusted; these policies are the real gate.
-- Legacy global content policies are restricted to the two Super Admins.
do $$ declare t text; begin
  foreach t in array array['event_documents','competitions','competition_results',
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
create policy community_settings on public.site_settings for select to authenticated using (key = 'whatsapp_url');
create policy "public settings" on public.site_settings for select to anon, authenticated using
  (key in ('github_url','linkedin_url','instagram_url','contact_email','contact_phone','address','footer_note','maintenance','maintenance_message'));
create policy "public approved projects" on public.projects for select to anon, authenticated using (status = 'approved');

-- Profiles are never a teammate directory. Google email is maintained by Auth.
create policy own_profile on public.profiles for select to authenticated using (id = auth.uid() or public.is_super());
create policy profile_edit on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy roster_departments on public.departments for select to anon, authenticated using (true);
create policy roster_terms on public.academic_years for select to anon, authenticated using (true);
create policy own_assignment on public.role_assignments for select to authenticated using (user_id = auth.uid() or public.is_super());
create policy invitation_review on public.admin_invitations for select to authenticated using (public.is_super());


create policy manage_events on public.events for all to authenticated using (public.is_super())
  with check (public.is_super() and (status <> 'published' or public.has_role('{chapter_lead}')));

-- registrations
create policy "own registrations read" on public.event_registrations for select to authenticated using (user_id = auth.uid() or public.has_role('{chapter_lead,technical_lead,department_lead,coordinator}'));
create policy "register self" on public.event_registrations for insert to authenticated with check (
  user_id = auth.uid() and status = 'registered' and exists (select 1 from public.events e where e.id = event_id and e.status = 'published'
    and e.registration_mode <> 'guest' and (e.eligible_years is null or year = any(e.eligible_years))
    and now() < coalesce(e.registration_deadline, e.starts_at)));
create policy "cancel own registration" on public.event_registrations for delete to authenticated using (user_id = auth.uid()
  and status = 'registered' and exists (select from public.events e where e.id = event_id
    and now() < coalesce(e.cancellation_deadline,e.starts_at)));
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

-- saved resources: strictly own rows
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
create policy "staff audit read" on public.audit_logs for select to authenticated using
  (public.is_super() or (department is not null and public.has_role('{department_lead}',department)));
create policy "staff audit insert" on public.audit_logs for insert to authenticated with check (public.is_admin() and actor_id = auth.uid());
-- rate_limits: no policies, so only the service role (bypasses RLS) can touch it.

-- ---------- storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-media', 'public-media', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('resource-files', 'resource-files', false, 10485760, array['application/pdf','application/msword','application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;
create policy "public media staff upload" on storage.objects for insert to authenticated with check (bucket_id in ('public-media','resource-files') and public.can_edit());
create policy "public media staff update" on storage.objects for update to authenticated using (bucket_id in ('public-media','resource-files') and public.can_edit());
create policy "public media staff delete" on storage.objects for delete to authenticated using (bucket_id in ('public-media','resource-files') and public.can_edit());
create policy "resource files staff read" on storage.objects for select to authenticated using (bucket_id = 'resource-files' and public.is_admin());
-- public-media is a public bucket, so its objects are served by URL without a select policy.

-- Direct API privileges are explicit even on projects without automatic table grants.
grant select on public.departments, public.academic_years, public.events, public.event_documents,
  public.competitions, public.competition_results, public.resource_categories, public.resources,
  public.team_members, public.mentors, public.gallery_albums, public.gallery_media, public.announcements,
  public.success_stories, public.achievements, public.opportunities, public.site_settings, public.projects to anon;
revoke all on public.admin_roles from anon, authenticated;
grant select on public.admin_roles to authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name,phone,branch,year,github_url,linkedin_url,bio,avatar_url,roadmap_stage,
  institution,course,graduation_year,roll_number,interests) on public.profiles to authenticated;

-- Public demo rows must never appear in regular discovery queries.
create policy hide_demo_events on public.events as restrictive for select to anon, authenticated using (not is_demo);
create policy hide_demo_contests on public.competitions as restrictive for select to anon, authenticated using (not is_demo);

-- Published content may be maintained directly by the owning team.
do $$ declare t text; scope text; begin
  for t,scope in select * from (values
    ('resources','technical'), ('resource_categories','technical'),
    ('gallery_media','photography'), ('gallery_albums','photography'),
    ('announcements','creative'), ('achievements','creative'), ('mentors','pr')
  ) as ownership(table_name,department) loop
    execute format(
      'create policy department_content on public.%I for all to authenticated
       using (public.has_role(''{department_lead,coordinator}'',%L))
       with check (public.has_role(''{department_lead,coordinator}'',%L))',t,scope,scope);
  end loop;
end $$;

-- Role assignment writes stay server-only. The bridge must never accept legacy writes.
revoke insert,update,delete on public.role_assignments, public.admin_invitations from authenticated;
grant execute on function public.has_role(public.chapter_role[],text), public.is_super(), public.is_admin(),
  public.can_edit(), public.is_team_member(uuid) to authenticated;
grant execute on function public.event_registration_count(uuid) to anon, authenticated;
