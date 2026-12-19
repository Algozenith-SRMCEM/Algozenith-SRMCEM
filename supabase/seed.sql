-- Development seed. Everything here is DEMO or structural. No student names, achievements or statistics.
insert into public.resource_categories (slug, name) values
 ('dsa-sheets','DSA Sheets'),('programming-notes','Programming Notes'),('development-roadmaps','Development Roadmaps'),('git-github','Git and GitHub'),
 ('resume-templates','Resume Templates'),('interview-prep','Interview Preparation'),('hackathon-guides','Hackathon Guides'),
 ('workshop-presentations','Workshop Presentations'),('event-recordings','Event Recordings'),('ai-tool-guides','AI Tool Guides') on conflict do nothing;

-- DEMO content (is_demo = true). Delete before launch.
insert into public.events (slug, title, description, category, starts_at, venue, registration_deadline, capacity, status, is_demo) values
 ('demo-git-github-workshop', '[DEMO] Git and GitHub Workshop', 'Demo event showing how event cards and registration work.', 'Technical Workshops', now() + interval '14 days', 'Seminar Hall', now() + interval '12 days', 100, 'published', true),
 ('demo-dsa-bootcamp', '[DEMO] DSA Bootcamp', 'Demo event for the DSA bootcamp layout.', 'DSA Bootcamps', now() + interval '30 days', 'Computer Lab 2', now() + interval '28 days', 60, 'published', true) on conflict do nothing;
insert into public.competitions (slug, title, description, kind, registration_opens, registration_closes, submission_deadline, min_team_size, max_team_size, status, is_demo) values
 ('demo-intra-hackathon', '[DEMO] Intra-college Hackathon', 'Demo competition showing team registration.', 'Intra-college Hackathon', now() - interval '1 day', now() + interval '20 days', now() + interval '35 days', 2, 4, 'published', true) on conflict do nothing;

-- Bootstrap the first admin AFTER that person has registered on the site:
--   insert into public.admin_roles (user_id, role) select id, 'SUPER_ADMIN' from auth.users where email = 'you@example.com';
