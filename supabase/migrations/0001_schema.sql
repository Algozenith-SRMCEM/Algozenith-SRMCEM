-- AlgoZenith SRMCEM Chapter: schema. Run in the Supabase SQL editor or via `supabase db push`.
create extension if not exists "pgcrypto";

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- identity ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, college_email text, phone text, branch text, year int check (year between 1 and 4),
  github_url text, linkedin_url text, bio text, avatar_url text, roadmap_stage text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index profiles_email_idx on public.profiles (lower(college_email));

create table public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('SUPER_ADMIN','CONTENT_ADMIN','VIEWER')),
  modules text[],                       -- null = all modules (CONTENT_ADMIN can be limited)
  created_by uuid references auth.users(id), created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, college_email) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), lower(new.email));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- helpers used by RLS ----------
create or replace function public.admin_role() returns text language sql stable security definer set search_path = public as
$$ select role from public.admin_roles where user_id = auth.uid() $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admin_roles where user_id = auth.uid()) $$;
create or replace function public.can_edit() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admin_roles where user_id = auth.uid() and role in ('SUPER_ADMIN','CONTENT_ADMIN')) $$;
create or replace function public.is_super() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admin_roles where user_id = auth.uid() and role = 'SUPER_ADMIN') $$;

-- ---------- events ----------
create table public.events (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, description text,
  category text not null, banner_url text, starts_at timestamptz not null, ends_at timestamptz, venue text, meeting_url text,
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
  user_id uuid not null references auth.users(id) on delete cascade, full_name text not null, email text not null, phone text,
  branch text, year int, status text not null default 'registered' check (status in ('registered','attended','cancelled','waitlist')),
  created_at timestamptz not null default now(), unique (event_id, user_id)
);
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
create table public.coding_challenges (
  id uuid primary key default gen_random_uuid(), title text not null, description text, difficulty text not null, topic text not null,
  deadline timestamptz, practice_url text not null, discussion text,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now()
);

-- ---------- learning ----------
create table public.learning_paths (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, description text,
  category text not null check (category in ('dsa','development','toolkit')), position int not null default 0,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now()
);
create table public.learning_modules (
  id uuid primary key default gen_random_uuid(), path_id uuid not null references public.learning_paths(id) on delete cascade,
  title text not null, position int not null default 0
);
create table public.learning_topics (
  id uuid primary key default gen_random_uuid(), path_id uuid not null references public.learning_paths(id) on delete cascade,
  module_id uuid references public.learning_modules(id) on delete set null, slug text not null unique, title text not null, intro text,
  objectives text[], prerequisites text[], outline text[], practice_problems jsonb, position int not null default 0,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index topics_path_idx on public.learning_topics (path_id, position);
create table public.learning_resources (
  id uuid primary key default gen_random_uuid(), topic_id uuid not null references public.learning_topics(id) on delete cascade,
  title text not null, url text not null, kind text not null check (kind in ('video','doc','article','practice')), position int not null default 0
);
create table public.student_learning_progress (
  user_id uuid not null references auth.users(id) on delete cascade, topic_id uuid not null references public.learning_topics(id) on delete cascade,
  completed_at timestamptz not null default now(), primary key (user_id, topic_id)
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
  id uuid primary key default gen_random_uuid(), full_name text not null, designation text not null, section text not null, branch text, academic_year text,
  bio text, photo_url text, skills text[], linkedin_url text, github_url text, is_alumni boolean not null default false, position int not null default 0,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now()
);
create table public.mentors (
  id uuid primary key default gen_random_uuid(), full_name text not null, kind text not null, expertise text[], intro text, photo_url text, contact_url text,
  status text not null default 'draft' check (status in ('draft','published','archived')), created_at timestamptz not null default now()
);
create table public.gallery_albums (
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
  foreach t in array array['profiles','events','competitions','learning_topics','announcements','membership_applications'] loop
    execute format('create trigger %1$s_updated before update on public.%1$I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
