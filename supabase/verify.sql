-- Read-only D1 smoke check. Expected result is true in every column.
with expected(name) as (
  select unnest(array[
    'academic_years', 'achievements', 'admin_invitations', 'announcements',
    'attendance_corrections', 'attendance_imports', 'attendance_records', 'audit_logs',
    'blog_posts', 'certificate_batches', 'certificate_deliveries', 'certificate_templates',
    'certificates', 'competition_results', 'competition_team_members', 'competition_teams',
    'competitions', 'contact_messages', 'departments', 'email_queue', 'event_approvals',
    'event_documents', 'event_meetings', 'event_passes', 'event_permissions', 'event_registrations',
    'event_sessions', 'events', 'gallery_albums', 'gallery_media', 'membership_applications',
    'mentors', 'newsletter_subscribers', 'notifications', 'opportunities', 'profiles',
    'project_members', 'projects', 'rate_limits', 'registration_answers', 'registration_questions',
    'resource_categories', 'resources', 'role_assignments', 'saved_resources', 'site_settings',
    'success_stories', 'team_members', 'editorial_bin'
  ])
)
select
  (select count(*)=49 from expected e join pg_tables p on p.tablename=e.name
    where p.schemaname='public' and p.rowsecurity) as all_tables_protected,
  (select count(*)=6 from public.departments) as six_departments,
  (select count(*)=1 from public.academic_years where is_current) as one_current_term,
  (select count(*)=4 from storage.buckets
    where (id='public-media' and public) or
      (id in ('certificate-templates','attendance-imports','resource-files') and not public)) as bucket_visibility,
  (select count(*)=0 from public.events where is_demo) as no_demo_events,
  not has_table_privilege('authenticated','public.email_queue','select') as mail_private,
  not has_table_privilege('anon','public.event_passes','select') as passes_private,
  not has_table_privilege('authenticated','public.role_assignments','insert') as roles_protected;
