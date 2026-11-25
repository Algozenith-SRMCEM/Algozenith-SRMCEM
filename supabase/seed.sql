-- Development seed. Everything here is DEMO or structural. No student names, achievements or statistics.
insert into public.resource_categories (slug, name) values
 ('dsa-sheets','DSA Sheets'),('programming-notes','Programming Notes'),('development-roadmaps','Development Roadmaps'),('git-github','Git and GitHub'),
 ('resume-templates','Resume Templates'),('interview-prep','Interview Preparation'),('hackathon-guides','Hackathon Guides'),
 ('workshop-presentations','Workshop Presentations'),('event-recordings','Event Recordings'),('ai-tool-guides','AI Tool Guides') on conflict do nothing;

insert into public.learning_paths (slug, title, description, category, position, status) values
 ('dsa','Data Structures and Algorithms','From fundamentals to dynamic programming.','dsa',1,'published'),
 ('development','Development','Web and full-stack development.','development',2,'published'),
 ('toolkit','Developer Toolkit','Tools every developer uses.','toolkit',3,'published') on conflict do nothing;

with p as (select id, slug from public.learning_paths), t(path, pos, title) as (values
 ('dsa',1,'Programming Fundamentals'),('dsa',2,'Arrays and Strings'),('dsa',3,'Searching and Sorting'),('dsa',4,'Recursion and Backtracking'),('dsa',5,'Linked Lists'),
 ('dsa',6,'Stacks and Queues'),('dsa',7,'Trees'),('dsa',8,'Graphs'),('dsa',9,'Dynamic Programming'),('dsa',10,'Competitive Programming'),
 ('development',1,'HTML'),('development',2,'CSS'),('development',3,'JavaScript'),('development',4,'React'),('development',5,'Frontend Development'),('development',6,'Backend Development'),
 ('development',7,'APIs'),('development',8,'Databases'),('development',9,'Full-Stack Development'),('development',10,'Git and GitHub'),('development',11,'Deployment and Hosting'),('development',12,'Real-world Projects'),
 ('toolkit',1,'VS Code'),('toolkit',2,'Git'),('toolkit',3,'GitHub'),('toolkit',4,'LinkedIn'),('toolkit',5,'AI Coding Assistants'))
insert into public.learning_topics (path_id, slug, title, intro, position, status)
select p.id, regexp_replace(lower(t.title), '[^a-z0-9]+', '-', 'g'), t.title, 'Overview of ' || t.title || '. Add objectives, prerequisites and curated links from the admin panel.', t.pos, 'published'
from t join p on p.slug = t.path on conflict do nothing;

-- DEMO content (is_demo = true). Delete before launch.
insert into public.events (slug, title, description, category, starts_at, venue, registration_deadline, capacity, status, is_demo) values
 ('demo-git-github-workshop', '[DEMO] Git and GitHub Workshop', 'Demo event showing how event cards and registration work.', 'Technical Workshops', now() + interval '14 days', 'Seminar Hall', now() + interval '12 days', 100, 'published', true),
 ('demo-dsa-bootcamp', '[DEMO] DSA Bootcamp', 'Demo event for the DSA bootcamp layout.', 'DSA Bootcamps', now() + interval '30 days', 'Computer Lab 2', now() + interval '28 days', 60, 'published', true) on conflict do nothing;
insert into public.competitions (slug, title, description, kind, registration_opens, registration_closes, submission_deadline, min_team_size, max_team_size, status, is_demo) values
 ('demo-intra-hackathon', '[DEMO] Intra-college Hackathon', 'Demo competition showing team registration.', 'Intra-college Hackathon', now() - interval '1 day', now() + interval '20 days', now() + interval '35 days', 2, 4, 'published', true) on conflict do nothing;

-- Bootstrap the first admin AFTER that person has registered on the site:
--   insert into public.admin_roles (user_id, role) select id, 'SUPER_ADMIN' from auth.users where email = 'you@example.com';
