-- AlgoZenith SRMCEM Chapter: schema. Run in the Supabase SQL editor or via `supabase db push`.
create extension if not exists "pgcrypto";

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- identity ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, college_email text, phone text, branch text, year int check (year between 1 and 4),
  github_url text, linkedin_url text, bio text, avatar_url text, roadmap_stage text,
  institution text, course text, graduation_year integer check (graduation_year between 2000 and 2200),
  roll_number text, interests text[] not null default '{}',
  check (lower(trim(institution)) is distinct from 'srmcem' or nullif(trim(roll_number),'') is not null),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index profiles_email_idx on public.profiles (lower(college_email));

-- The public roster and private authorization records have independent lifecycles.
create table public.departments (
  code text primary key,
  name text not null unique,
  managed_by text references public.departments(code),
  check (managed_by is distinct from code)
);
insert into public.departments values
  ('leadership','Leadership',null),
  ('technical','Technical','leadership'),
  ('events','Event Management','leadership'),
  ('pr','Public Relations','leadership'),
  ('creative','Content, Design and Social Media','leadership'),
  ('photography','Photography','creative');

create table public.academic_years (
  start_year integer primary key check (start_year between 2000 and 2200),
  is_current boolean not null default false
);
create unique index one_current_term on public.academic_years(is_current) where is_current;
insert into public.academic_years values (2026, true);

create type public.chapter_role as enum
  ('chapter_lead','technical_lead','department_lead','coordinator','volunteer');

create table public.role_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  role public.chapter_role not null,
  department text not null references public.departments,
  term integer not null references public.academic_years,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  check (revoked_at is null or revoked_at >= granted_at),
  check (case role
    when 'chapter_lead' then department = 'leadership'
    when 'technical_lead' then department = 'technical'
    when 'department_lead' then department in ('events','pr','creative')
    else true end)
);
-- Manual handover. Changing the displayed academic year never grants access.
create unique index active_role_per_user on public.role_assignments(user_id) where revoked_at is null;
create unique index active_department_head on public.role_assignments(department)
  where revoked_at is null and role in ('chapter_lead','technical_lead','department_lead');

create table public.admin_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(trim(email)) and email <> ''),
  role public.chapter_role not null,
  department text not null references public.departments,
  term integer not null references public.academic_years,
  invited_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  revoked_at timestamptz
);
create unique index pending_invitation on public.admin_invitations(email)
  where accepted_at is null and revoked_at is null;

-- Read-only bridge for the existing UI until Google onboarding in D2.
-- Department access uses explicit policies, never legacy global admin privileges.
create view public.admin_roles with (security_invoker = true) as
  select user_id, 'SUPER_ADMIN'::text as role, null::text[] as modules
  from public.role_assignments
  where revoked_at is null and role in ('chapter_lead','technical_lead');

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, college_email) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), lower(new.email));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- helpers used by RLS ----------
create function public.has_role(roles public.chapter_role[], scope text default null)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select from public.role_assignments a
    where a.user_id = auth.uid() and a.revoked_at is null and a.role = any(roles)
      and (scope is null or scope = a.department or (scope = 'photography' and a.department = 'creative' and a.role = 'department_lead')))
$$;
create function public.is_super() returns boolean language sql stable as $$
  select public.has_role('{chapter_lead,technical_lead}')
$$;
create function public.is_admin() returns boolean language sql stable as $$ select public.is_super() $$;
create function public.can_edit() returns boolean language sql stable as $$ select public.is_super() $$;

-- ---------- events ----------
create table public.events (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, description text,
  category text not null, banner_url text, starts_at timestamptz not null, ends_at timestamptz, venue text, registration_mode text not null default 'both' check (registration_mode in ('guest','account','both')),
  eligible_years integer[], cancellation_deadline timestamptz,
  speaker_name text, speaker_bio text, eligibility text, registration_deadline timestamptz, capacity int check (capacity is null or capacity > 0),
  status text not null default 'draft' check (status in ('draft','published','archived')), recap text, is_demo boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index events_status_start_idx on public.events (status, starts_at);

create table public.event_documents (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete cascade,
  title text not null, url text not null, created_at timestamptz not null default now()
);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade, full_name text not null, email text not null, phone text,
  institution text, roll_number text, branch text, year int check (year between 1 and 4),
  check (trim(email) <> ''),
  check (nullif(trim(roll_number),'') is null or nullif(trim(institution),'') is not null),
  check (lower(trim(institution)) is distinct from 'srmcem' or nullif(trim(roll_number),'') is not null),
  status text not null default 'registered' check (status in ('registered','attended','cancelled')),
  created_at timestamptz not null default now(), unique (event_id, id)
);
create unique index active_account on public.event_registrations(event_id,user_id) where status <> 'cancelled';
create unique index active_email on public.event_registrations(event_id,lower(trim(email))) where status <> 'cancelled';
create unique index active_roll on public.event_registrations(event_id,lower(trim(institution)),lower(trim(roll_number)))
  where status <> 'cancelled' and nullif(trim(roll_number),'') is not null;
create index event_reg_user_idx on public.event_registrations (user_id);

create or replace function public.event_registration_count(p_event_id uuid) returns int language sql stable security definer set search_path = public as
$$ select count(*)::int from public.event_registrations where event_id = p_event_id and status <> 'cancelled' $$;

-- ---------- competitions ----------
create table public.competitions (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, description text, kind text not null,
  banner_url text, rules text, eligibility text, problem_statements text, registration_opens timestamptz, registration_closes timestamptz,
  submission_deadline timestamptz, submission_instructions text, submission_url text,
  min_team_size int not null default 1 check (min_team_size >= 1), max_team_size int not null default 4 check (max_team_size >= min_team_size),
  status text not null default 'draft' check (status in ('draft','published','archived')), is_demo boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.competition_teams (
  id uuid primary key default gen_random_uuid(), competition_id uuid not null references public.competitions(id) on delete cascade,
  name text not null, leader_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')), created_at timestamptz not null default now(),
  unique (competition_id, name), unique (competition_id, leader_id)
);
create table public.competition_team_members (
  team_id uuid not null references public.competition_teams(id) on delete cascade,
  competition_id uuid not null references public.competitions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, created_at timestamptz not null default now(),
  primary key (team_id, user_id),
  unique (competition_id, user_id)       -- one team per student per competition
);
create table public.competition_results (
  id uuid primary key default gen_random_uuid(), competition_id uuid not null references public.competitions(id) on delete cascade,
  team_id uuid references public.competition_teams(id) on delete set null, rank int, title text not null, notes text,
  published boolean not null default false, created_at timestamptz not null default now()
);
-- ---------- resources ----------
create table public.resource_categories (id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null);
create table public.resources (
  id uuid primary key default gen_random_uuid(), title text not null, description text, category_id uuid references public.resource_categories(id) on delete set null,
  tags text[], resource_type text not null check (resource_type in ('pdf','link','video','document')), external_url text, file_path text,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now(),
  check (external_url is not null or file_path is not null)
);
create table public.saved_resources (
  user_id uuid not null references auth.users(id) on delete cascade, resource_id uuid not null references public.resources(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (user_id, resource_id)
);

-- ---------- people, gallery, content ----------
create table public.team_members (
  department text references public.departments, term integer references public.academic_years,
  id uuid primary key default gen_random_uuid(), full_name text not null, designation text not null, section text not null, branch text, academic_year text,
  bio text, photo_url text, skills text[], linkedin_url text, github_url text, is_alumni boolean not null default false, position int not null default 0,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now()
);
create table public.mentors (
  id uuid primary key default gen_random_uuid(), full_name text not null, kind text not null, expertise text[], intro text, photo_url text, contact_url text,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now()
);
create table public.gallery_albums (
  drive_url text,
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, category text not null,
  event_id uuid references public.events(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now()
);
create table public.gallery_media (
  id uuid primary key default gen_random_uuid(), album_id uuid not null references public.gallery_albums(id) on delete cascade,
  event_id uuid references public.events(id) on delete set null, url text not null, caption text, position int not null default 0, created_at timestamptz not null default now()
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, category text not null, excerpt text, body text not null,
  cover_url text, featured boolean not null default false, published_at timestamptz,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.blog_posts (like public.announcements including all);  -- reserved for long-form articles; UI currently uses announcements
create table public.success_stories (
  id uuid primary key default gen_random_uuid(), name text not null, department text, year text, achievement text, quote text not null, photo_url text,
  linkedin_url text, github_url text, position int not null default 0, verified boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now(),
  check (status <> 'published' or verified)   -- cannot publish an unverified story
);
create table public.achievements (
  id uuid primary key default gen_random_uuid(), title text not null, description text, student_name text, org_name text, photo_url text,
  featured boolean not null default false, status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now()
);

-- ---------- community ----------
create table public.membership_applications (
  id uuid primary key default gen_random_uuid(), full_name text not null, college_email text not null, phone text not null, branch text not null,
  year int not null check (year between 1 and 4), interests text[] not null, skill_level text not null, github_url text, linkedin_url text,
  reason text not null, consent boolean not null check (consent), admin_notes text,
  status text not null default 'pending' check (status in ('pending','under_review','approved','rejected')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index applications_email_idx on public.membership_applications (lower(college_email));

create table public.projects (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, problem text, description text not null, cover_url text,
  tech_stack text[], member_names text, github_url text, live_url text, demo_video_url text, featured boolean not null default false,
  submitted_by uuid references auth.users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')), created_at timestamptz not null default now()
);
create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member', primary key (project_id, user_id)
);
create table public.opportunities (
  id uuid primary key default gen_random_uuid(), title text not null, category text not null, source text not null, description text, eligibility text,
  deadline timestamptz, apply_url text not null, status text not null default 'open' check (status in ('open','closed')), created_at timestamptz not null default now()
);
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(), email text not null, consent boolean not null check (consent), unsubscribe_token uuid not null unique,
  unsubscribed_at timestamptz, created_at timestamptz not null default now()
);
create unique index newsletter_email_idx on public.newsletter_subscribers (lower(email));
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(), name text not null, email text not null, subject text not null, message text not null,
  status text not null default 'new' check (status in ('new','read','replied')), created_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade,  -- null = broadcast to admins
  kind text not null, title text not null, href text, read boolean not null default false, created_at timestamptz not null default now()
);
create table public.audit_logs (
  department text references public.departments,
  id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id) on delete set null, action text not null, module text not null,
  record_id uuid, meta jsonb not null default '{}', created_at timestamptz not null default now()
);
create table public.site_settings (key text primary key, value text not null, updated_at timestamptz not null default now());
create table public.rate_limits (key text primary key, window_start timestamptz not null, count int not null);

-- fixed-window limiter, callable only with the service role
create or replace function public.check_rate_limit(p_key text, p_max int, p_window_seconds int) returns boolean language plpgsql security definer set search_path = public as $$
declare r public.rate_limits;
begin
  insert into public.rate_limits as t (key, window_start, count) values (p_key, now(), 1)
  on conflict (key) do update set
    window_start = case when t.window_start < now() - make_interval(secs => p_window_seconds) then now() else t.window_start end,
    count = case when t.window_start < now() - make_interval(secs => p_window_seconds) then 1 else t.count + 1 end
  returning * into r;
  return r.count <= p_max;
end $$;
revoke all on function public.check_rate_limit(text,int,int) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text,int,int) to service_role;

-- updated_at triggers
do $$ declare t text; begin
  foreach t in array array['profiles','events','competitions','announcements','membership_applications'] loop
    execute format('create trigger %1$s_updated before update on public.%1$I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Keep all chapter records private between migration transactions.
do $$ declare t text; begin
  foreach t in array array['profiles','role_assignments','departments','academic_years','admin_invitations','events','event_documents','event_registrations','competitions','competition_teams','competition_team_members','competition_results',
    'resource_categories','resources','saved_resources',
    'team_members','mentors','gallery_albums','gallery_media','announcements','blog_posts','success_stories','achievements','membership_applications','projects','project_members',
    'opportunities','newsletter_subscribers','contact_messages','notifications','audit_logs','site_settings','rate_limits'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant select,insert,update,delete on public.%I to authenticated, service_role',t);
  end loop;
end $$;
