-- Disposable empty PostgreSQL only. Fail before touching a Supabase database.
create schema auth;
create schema storage;
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema auth, storage to anon, authenticated, service_role;
create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(), name text, bucket_id text references storage.buckets);
alter table storage.objects enable row level security;
grant select,insert,update,delete on storage.objects to anon,authenticated;
alter table auth.users add column email_confirmed_at timestamptz;
create table auth.identities(user_id uuid references auth.users on delete cascade,provider text,identity_data jsonb);
