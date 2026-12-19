-- Requires tests/bootstrap.sql on a disposable database. Never run on a shared project.
begin;
create function pg_temp.check_that(ok boolean, label text) returns void language plpgsql as $$
begin
  if ok is distinct from true then raise exception 'Failed: %', label; end if;
end $$;

select pg_temp.check_that(not exists (
  select from pg_tables where schemaname='public' and not rowsecurity), 'RLS coverage');
select pg_temp.check_that((select count(*)=6 from departments), 'chapter departments');
select pg_temp.check_that((select count(*)=1 from academic_years where is_current), 'current term');
select pg_temp.check_that((select count(*)=3 from storage.buckets where not public), 'private buckets');
select pg_temp.check_that((select count(*)=2 from events where is_demo), 'repeatable seed');

-- Two students, Chapter Lead, Technical Lead, volunteer, coordinator and department lead.
insert into auth.users(id,email)
select lpad(i::text,32,'0')::uuid, 'fixture'||i||'@example.invalid' from generate_series(1,7) i;
insert into role_assignments(user_id,role,department,term) values
 ('00000000000000000000000000000003','chapter_lead','leadership',2026),
 ('00000000000000000000000000000004','technical_lead','technical',2026),
 ('00000000000000000000000000000005','volunteer','events',2026),
 ('00000000000000000000000000000006','coordinator','technical',2026),
 ('00000000000000000000000000000007','department_lead','events',2026);
insert into events(id,slug,title,category,starts_at,status) values
 ('00000000000000000000000000000010','open','Fixture','Workshop',now()+interval '1 day','published'),
 ('00000000000000000000000000000011','draft','Draft','Workshop',now()+interval '1 day','draft');
insert into event_meetings values ('00000000000000000000000000000010','https://example.invalid');
insert into event_permissions
select id,'00000000000000000000000000000010','scan',now()+interval '1 hour' from role_assignments where role='volunteer';
insert into event_permissions
select id,'00000000000000000000000000000010','attendance',now()-interval '1 hour' from role_assignments where role='coordinator';
insert into audit_logs(action,module,department) values ('test','events','events'),('test','other','technical');

set local role service_role;
insert into event_registrations(event_id,full_name,email,institution,roll_number)
values ('00000000000000000000000000000010','Guest','guest@example.invalid','SRMCEM','ABC');
do $$ begin
  begin
    insert into event_registrations(event_id,full_name,email) values ('00000000000000000000000000000010','Duplicate',' GUEST@example.invalid ');
    raise exception 'duplicate email accepted';
  exception when unique_violation then null; end;
  begin
    insert into event_registrations(event_id,full_name,email,institution,roll_number)
      values ('00000000000000000000000000000010','Duplicate','other@example.invalid','srmcem',' abc ');
    raise exception 'duplicate roll accepted';
  exception when unique_violation then null; end;
end $$;

set local role anon;
select pg_temp.check_that((select count(*)=1 from events), 'hide drafts and demo events');
select pg_temp.check_that(not has_table_privilege(current_user,'event_passes','select'), 'pass privacy');
select pg_temp.check_that(not has_table_privilege(current_user,'email_queue','select'), 'mail privacy');
do $$ begin
  begin perform * from event_registrations; raise exception 'anonymous roster exposed';
  exception when insufficient_privilege then null; end;
end $$;

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';
select pg_temp.check_that((select count(*)=1 from profiles), 'profile trigger and owner access');
select pg_temp.check_that(not exists(select from admin_roles), 'no admin by default');
do $$ begin
  begin update profiles set institution='SRMCEM' where id=auth.uid(); raise exception 'missing roll accepted';
  exception when check_violation then null; end;
  begin insert into role_assignments(user_id,role,department,term) values (auth.uid(),'coordinator','pr',2026);
    raise exception 'role self-assignment';
  exception when insufficient_privilege then null; end;
  begin insert into storage.objects(bucket_id) values ('certificate-templates'); raise exception 'template upload';
  exception when insufficient_privilege then null; end;
end $$;
insert into event_registrations(event_id,user_id,full_name,email,institution,roll_number)
values ('00000000000000000000000000000010',auth.uid(),'Student','fixture1@example.invalid','Other','ABC');
select pg_temp.check_that((select count(*)=1 from event_meetings),'registered meeting access');
reset role;
insert into event_sessions(id,event_id,title,opens_at,closes_at)
values ('00000000000000000000000000000020','00000000000000000000000000000010','Session',now(),now()+interval '1 hour'),
       ('00000000000000000000000000000021','00000000000000000000000000000011','Other',now(),now()+interval '1 hour');
insert into attendance_records(event_id,registration_id,session_id,present,source)
  select event_id,id,'00000000000000000000000000000020',true,'scan' from event_registrations where user_id=auth.uid();
do $$ begin
  begin
    insert into attendance_records(event_id,registration_id,session_id,present,source)
      select event_id,id,'00000000000000000000000000000021',true,'scan' from event_registrations where user_id=auth.uid();
    raise exception 'cross-event attendance';
  exception when foreign_key_violation then null; end;
  begin
    insert into attendance_records(event_id,registration_id,session_id,present,source)
      select event_id,registration_id,session_id,true,'scan' from attendance_records;
    raise exception 'duplicate attendance';
  exception when unique_violation then null; end;
end $$;
insert into certificate_templates(event_id,category,version,object_path,fields)
  select id,'participant',1,'fixture.pdf','[]' from events where slug='open';
insert into certificate_batches(event_id,template_id,category,eligibility)
  select event_id,id,category,'{}' from certificate_templates;
insert into certificates(event_id,registration_id,batch_id,category,snapshot)
  select r.event_id,r.id,b.id,b.category,'{}' from event_registrations r join certificate_batches b using(event_id)
  where r.user_id=auth.uid();
set local role authenticated;
select pg_temp.check_that((select count(*)=1 from certificates),'own certificate');
select pg_temp.check_that((select count(*)=1 from attendance_records),'own attendance');
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000002';
select pg_temp.check_that(not exists(select from certificates),'certificate privacy');
select pg_temp.check_that(not exists(select from attendance_records),'attendance privacy');
select pg_temp.check_that(not exists(select from profiles where id<>auth.uid()), 'other profiles private');
select pg_temp.check_that(not exists(select from event_meetings), 'meeting private');
select pg_temp.check_that(not exists(select from event_registrations), 'guest and student registrations private');
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000005';
select pg_temp.check_that(event_access('00000000000000000000000000000010','scan'), 'assigned scanner');
select pg_temp.check_that(not exists(select from event_registrations), 'no volunteer export');
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000006';
select pg_temp.check_that(not event_access('00000000000000000000000000000010','attendance'), 'expired permission');
select pg_temp.check_that((select count(*)=2 from event_registrations), 'coordinator export');
insert into resource_categories(slug,name) values ('fixture-resources','Fixture');
do $$ begin
  begin insert into gallery_albums(slug,title) values ('unauthorized','Fixture'); raise exception 'cross-department write';
  exception when insufficient_privilege then null; end;
end $$;
select pg_temp.check_that(not exists(select from certificates),'export excludes certificates');
select pg_temp.check_that(not exists(select from attendance_records),'expired grant hides records');
select pg_temp.check_that(not exists(select from audit_logs), 'coordinator logs restricted');
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000007';
select pg_temp.check_that((select count(*)=1 from audit_logs), 'department log scope');
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000004';
select pg_temp.check_that(is_super(), 'technical lead admin');
do $$ begin
  begin update events set status='published' where slug='draft'; raise exception 'co-lead approved';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000003';
update events set status='published' where slug='draft';
select pg_temp.check_that(exists(select from events where slug='draft' and status='published'), 'chapter approval');
rollback;
