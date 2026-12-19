-- Private operational records. Write via reviewed server operations in D2 and D6–D9.
create table public.event_permissions (
  assignment_id uuid references public.role_assignments on delete cascade,
  event_id uuid references public.events on delete cascade,
  action text check (action in ('scan','attendance','registrations','certificates','reports')),
  expires_at timestamptz not null,
  primary key (assignment_id,event_id,action)
);
create function public.event_access(target uuid, capability text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.event_permissions p
    join public.role_assignments a on a.id=p.assignment_id
    where a.user_id=auth.uid() and a.revoked_at is null and p.expires_at > now()
      and p.event_id=target and p.action=capability
      and (a.role <> 'volunteer' or capability='scan'))
$$;

create table public.event_meetings (
  event_id uuid primary key references public.events on delete cascade,
  meeting_url text not null check (meeting_url like 'https://%')
);
create table public.event_approvals (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events on delete cascade,
  reviewer uuid references auth.users on delete set null,
  decision text not null check (decision in ('approved','changes_requested','rejected')),
  revision integer not null check (revision > 0),
  notes text, created_at timestamptz not null default now()
);
create table public.event_sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events on delete cascade,
  title text not null, opens_at timestamptz not null, closes_at timestamptz not null,
  finalized_at timestamptz, cancelled boolean not null default false,
  mandatory boolean not null default false, qr_digest text unique,
  check (closes_at > opens_at), unique (event_id,id)
);
create table public.registration_questions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events on delete cascade,
  prompt text not null, required boolean not null default false,
  options jsonb, position integer not null default 0, unique(event_id,id)
);
create table public.registration_answers (
  event_id uuid not null, registration_id uuid, question_id uuid, answer jsonb not null,
  primary key (registration_id,question_id),
  foreign key(event_id,registration_id) references public.event_registrations(event_id,id) on delete cascade,
  foreign key(event_id,question_id) references public.registration_questions(event_id,id) on delete cascade
);
create table public.event_passes (
  registration_id uuid primary key references public.event_registrations on delete cascade,
  credential_digest text not null unique, revoked_at timestamptz, issued_at timestamptz not null default now()
);
create table public.attendance_imports (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.event_sessions on delete cascade,
  fingerprint text not null, source text not null check (source in ('xlsx','sheets')),
  created_at timestamptz not null default now(), unique(session_id,fingerprint)
);
create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null, session_id uuid not null, registration_id uuid not null,
  present boolean not null, source text not null check (source in ('scan','self','manual','xlsx','sheets')),
  recorded_by uuid references auth.users on delete set null,
  recorded_at timestamptz not null default now(), unique (session_id,registration_id),
  foreign key(event_id,registration_id) references public.event_registrations(event_id,id) on delete cascade,
  foreign key(event_id,session_id) references public.event_sessions(event_id,id) on delete cascade
);
create table public.attendance_corrections (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.attendance_records on delete cascade,
  actor_id uuid references auth.users on delete set null,
  previous boolean not null, replacement boolean not null check (previous <> replacement),
  reason text not null check (trim(reason) <> ''), created_at timestamptz not null default now()
);

create table public.certificate_templates (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events on delete cascade,
  category text not null, version integer not null check (version > 0),
  object_path text not null unique, fields jsonb not null,
  unique(event_id,category,version), unique(event_id,id,category)
);
create table public.certificate_batches (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null, template_id uuid not null, category text not null,
  eligibility jsonb not null, scheduled_at timestamptz, approved_at timestamptz,
  foreign key(event_id,template_id,category) references public.certificate_templates(event_id,id,category),
  unique(event_id,id,category)
);
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null, registration_id uuid not null, batch_id uuid not null,
  category text not null, revision int not null default 1 check (revision > 0),
  snapshot jsonb not null, issued_at timestamptz not null default now(), revoked_at timestamptz,
  foreign key(event_id,registration_id) references public.event_registrations(event_id,id) on delete cascade,
  foreign key(event_id,batch_id,category) references public.certificate_batches(event_id,id,category),
  unique(registration_id,category,revision)
);
create unique index current_certificate on public.certificates(registration_id,category) where revoked_at is null;
create table public.email_queue (
  id uuid primary key default gen_random_uuid(),
  certificate_id uuid not null references public.certificates on delete cascade,
  delivery_key text not null unique, attempts integer not null default 0 check (attempts >= 0),
  status text not null default 'pending' check (status in ('pending','leased','sent','failed','review')),
  due_at timestamptz not null default now(), lease_until timestamptz
);
create index email_due on public.email_queue(status,due_at);
create table public.certificate_deliveries (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.email_queue on delete cascade,
  attempted_at timestamptz not null default now(), outcome text not null, provider_ref text
);

do $$ declare t text; begin
  foreach t in array array['event_permissions','event_meetings','event_approvals','event_sessions',
    'registration_questions','registration_answers','event_passes','attendance_imports','attendance_records',
    'attendance_corrections','certificate_templates','certificate_batches','certificates','email_queue','certificate_deliveries'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant select,insert,update,delete on public.%I to service_role',t);
  end loop;
end $$;
grant select on public.registration_questions to anon, authenticated;
create policy published_questions on public.registration_questions for select to anon, authenticated
  using (exists (select from public.events e where e.id=event_id and e.status='published'));

-- Check actual ownership, independent of the wider registration export policy.
grant select on public.attendance_records, public.certificates, public.event_meetings to authenticated;
create policy read_attendance on public.attendance_records for select to authenticated using (
  public.event_access(event_id,'attendance') or public.is_super() or
  exists (select from public.event_registrations r where r.id=registration_id and r.user_id=auth.uid()));
create policy read_certificate on public.certificates for select to authenticated using (
  public.event_access(event_id,'certificates') or public.is_super() or
  (revoked_at is null and exists (select from public.event_registrations r where r.id=registration_id and r.user_id=auth.uid())));
create policy read_meeting on public.event_meetings for select to authenticated using (
  public.is_super() or exists (select from public.event_registrations r join public.events e on e.id=r.event_id
    where r.event_id=event_meetings.event_id and r.user_id=auth.uid() and r.status <> 'cancelled' and e.status='published'));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values
  ('certificate-templates','certificate-templates',false,10485760,array['application/pdf','image/jpeg']),
  ('attendance-imports','attendance-imports',false,5242880,array['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);
grant execute on function public.event_access(uuid,text) to authenticated;
