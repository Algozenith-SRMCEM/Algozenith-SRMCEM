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
do $$ begin
  begin insert into event_registrations(event_id,user_id,full_name,email) values('00000000000000000000000000000010',auth.uid(),'Test','x@example.invalid');
    raise exception 'direct registration'; exception when insufficient_privilege then null; end;
end $$;
reset role;
insert into event_registrations(event_id,user_id,full_name,email,institution,roll_number)
values ('00000000000000000000000000000010',auth.uid(),'Student','fixture1@example.invalid','Other','ABC');
set local role authenticated;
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
insert into storage.objects(bucket_id,name) values ('resource-files','resources/fixture.pdf');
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
do $$ declare target uuid:='00000000000000000000000000000011'; begin
  perform review_event(target,1,'submit');
  perform review_event(target,1,'return');
  insert into registration_questions(event_id,prompt,required,options)
    values(target,'Language?',true,'["Java","Python"]');
  perform review_event(target,2,'submit');
  begin perform review_event(target,1,'approve'); raise exception 'stale approval';
  exception when no_data_found then null; end;
  perform pg_temp.check_that(exists(select from registration_questions where event_id=target and required),'saved question');
end $$;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000006';
do $$ begin
  begin perform review_event('00000000000000000000000000000011',2,'approve'); raise exception 'coordinator approved';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000004';
do $$ declare target uuid:='00000000000000000000000000000011'; begin
  perform review_event(target,2,'approve');
  begin perform review_event(target,2,'cancel'); raise exception 'co-lead cancelled';
  exception when insufficient_privilege then null; end;
  begin perform review_event(target,2,'archive'); raise exception 'co-lead archived';
  exception when insufficient_privilege then null; end;
end $$;
select pg_temp.check_that(exists(select from events where slug='draft' and status='published' and not submitted),'co-lead approval');
do $$ declare target uuid := '00000000000000000000000000000011'; begin
  update events set event_mode='Hybrid' where id=target;
  perform pg_temp.check_that(exists(select from events where id=target and status='draft'
    and revision=3 and not submitted),'format change requires approval');
  perform review_event(target,3,'submit');
  perform review_event(target,3,'approve');
  begin
    perform open_session(target,gen_random_uuid(),'Overnight','2026-12-20T23:00+05:30','2026-12-20T01:00+05:30',true,'invalid-window');
    raise exception 'accepted backwards session';
  exception when check_violation then null; end;
  perform open_session(target,gen_random_uuid(),'Overnight','2026-12-20T23:00+05:30','2026-12-21T01:00+05:30',true,'valid-window');
  perform pg_temp.check_that(exists(select 1 from event_sessions where title='Overnight' and event_id=target),'lead can open overnight session');
end $$;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000003';

-- Google invitations are matched against the verified identity, not editable metadata.
select invite_organizer('fixture2@example.invalid','coordinator','technical');
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000002';
select pg_temp.check_that(not accept_chapter_invitation(),'unverified denied');
do $$ begin
  begin perform invite_organizer('student@example.invalid','chapter_lead','leadership');
    raise exception 'student invitation accepted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
update auth.users set email_confirmed_at=now() where id=auth.uid();
insert into auth.identities values(auth.uid(),'google','{"email":"fixture2@example.invalid","email_verified":true}');
set local role authenticated;
select pg_temp.check_that(accept_chapter_invitation(),'invitation applied');
select pg_temp.check_that(not accept_chapter_invitation(),'claim is one time');
select pg_temp.check_that(has_role('{coordinator}','technical'),'technical grant');
reset role;
do $$ begin
  begin delete from auth.users where id=auth.uid();
    raise exception 'active organizer deleted' using errcode='23514';
  exception when raise_exception then
    if sqlerrm <> 'Transfer active responsibilities before deletion' then raise; end if;
  end;
end $$;
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000003';
select revoke_organizer(id,false) from role_assignments where user_id='00000000000000000000000000000002';
reset role;
delete from auth.users where id='00000000000000000000000000000002';
select pg_temp.check_that(not exists(select from profiles where id='00000000000000000000000000000002'),'profile cascade');

-- Operations console and privacy boundaries
insert into mentors(id,full_name,kind,expertise,status)
  values('00000000000000000000000000000099','Example','Staff',array['Testing'],'published');
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000006';
do $$ begin
  begin perform set_maintenance(true,'unauthorized'); raise exception 'coordinator paused site';
  exception when insufficient_privilege then null; end;
  begin perform manage_editorial('mentors','00000000000000000000000000000099','remove'); raise exception 'foreign delete';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000003';
select set_maintenance(true,'Back soon');
select manage_editorial('mentors','00000000000000000000000000000099','remove');
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';
select pg_temp.check_that(maintenance_active(),'pause visible');
select pg_temp.check_that(not exists(select from mentors where full_name='Example'),'removed hidden');
select pg_temp.check_that(not exists(select from editorial_bin),'bin private');
do $$ begin
  begin update saved_resources set resource_id=resource_id where false; raise exception 'write not blocked';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000004';
select set_maintenance(false,'');
select pg_temp.check_that(not maintenance_active(),'recovered');
select manage_editorial('mentors','00000000000000000000000000000099','restore');
select pg_temp.check_that(exists(select from mentors where full_name='Example'),'restored');
select manage_editorial('mentors','00000000000000000000000000000099','remove');
reset role;
update editorial_bin set removed_at=now()-interval '31 days';
update auth.users set email_confirmed_at=now() where email='fixture1@example.invalid';
insert into auth.identities values('00000000000000000000000000000001','google','{"email":"fixture1@example.invalid","email_verified":true}');
set local role authenticated;
select pg_temp.check_that(purge_expired_content()=1 and not exists(select from editorial_bin),'expired purge');
select pg_temp.check_that(purge_expired_content()=0,'purge retry');
select advance_year(2026);
select pg_temp.check_that(is_super() and exists(select from academic_years where is_current and start_year=2027),'term preserves roles');
do $$ begin
  begin perform transfer_lead((select id from role_assignments where user_id=auth.uid() and revoked_at is null),
    '00000000000000000000000000000005'); raise exception 'unverified handover' using errcode='23514';
  exception when raise_exception then if sqlerrm<>'Select a different verified successor' then raise; end if; end;
end $$;
select pg_temp.check_that(is_super(),'failed handover retained access');
select transfer_lead(id,'00000000000000000000000000000001') from role_assignments where user_id=auth.uid() and revoked_at is null;
select pg_temp.check_that(not is_super(),'outgoing access removed');
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';
select pg_temp.check_that(is_super(),'incoming access granted');

reset role;
insert into events(id,title,slug,category,starts_at,capacity,eligible_years,registration_mode) values
 ('00000000000000000000000000000123','Limited','limited','Workshop',now()+interval '3 days',1,array[2],'guest');
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000003';
select review_event('00000000000000000000000000000123',1,'submit');
select review_event('00000000000000000000000000000123',1,'approve');
select pg_temp.check_that(not has_function_privilege('authenticated','reserve_event(uuid,uuid,uuid,jsonb,text,text,jsonb)','execute'),'reserve service only');
set local role service_role;
do $$ declare
  event uuid:='00000000000000000000000000000123';
  reg uuid:=gen_random_uuid();
  details jsonb:='{"fullName":"Example","email":"guest2@example.invalid","institution":"Test","year":"2"}';
begin
  begin perform reserve_event(event,null,reg,details||'{"year":"1"}'::jsonb,'test','receipt','{}');
    raise exception 'year accepted' using errcode='23514';
  exception when raise_exception then if sqlerrm<>'Ineligible' then raise; end if; end;
  perform reserve_event(event,null,reg,details,'test','receipt','{}');
  perform reserve_event(event,null,reg,details,'test','receipt','{}');
  begin perform reserve_event(event,null,gen_random_uuid(),details,'other','other','{}');
    raise exception 'overbooked' using errcode='23514';
  exception when raise_exception then if sqlerrm<>'Full' then raise; end if; end;
  begin perform cancel_reservation(reg,null,'wrong'); raise exception 'wrong receipt';
  exception when insufficient_privilege then null; end;
  perform cancel_reservation(reg,null,'receipt');
  perform cancel_reservation(reg,null,'receipt');
  if not exists(select from event_passes where registration_id=reg and revoked_at is not null) then raise exception 'pass not revoked'; end if;
  perform reserve_event(event,null,gen_random_uuid(),details,'other','other','{}');
end $$;
set local role authenticated;
select review_event('00000000000000000000000000000123',1,'cancel');
select pg_temp.check_that(event_registration_count('00000000000000000000000000000123')=0,'event cancellation');

-- Check-in needs a live event grant and is idempotent across methods.
reset role;
insert into event_passes(registration_id,credential_digest)
  select id,'guest-proof' from event_registrations where email='guest@example.invalid';
update event_sessions set qr_digest='session-proof' where title='Session';
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000005';
select pg_temp.check_that(record_presence('00000000000000000000000000000020','scan','guest-proof')='recorded','scan');
select pg_temp.check_that(record_presence('00000000000000000000000000000020','scan','guest-proof')='duplicate','scan retry');
select pg_temp.check_that(record_presence('00000000000000000000000000000020','scan','bad')='invalid','invalid credential');
do $$ begin
  begin perform record_presence('00000000000000000000000000000020','manual',null); raise exception 'volunteer edit';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';
select pg_temp.check_that(record_presence('00000000000000000000000000000020','self','session-proof')='duplicate','self retry');
select pg_temp.check_that(record_presence('00000000000000000000000000000020','manual',null,id,false)='conflict','require reason')
  from event_registrations where email='guest@example.invalid';
select pg_temp.check_that(record_presence('00000000000000000000000000000020','manual',null,id,false,'Review')='corrected','correction')
  from event_registrations where email='guest@example.invalid';
reset role;
update event_sessions set finalized_at=now() where title='Session';
set local role authenticated;
do $$ declare t uuid; ids uuid[]; cert uuid; target uuid:='00000000000000000000000000000010';
begin
  select array_agg(registration) into ids from certificate_candidates(target,80) where exclusion is null;
  if cardinality(ids) is distinct from 1 then raise exception 'Expected one eligible student'; end if;
  t:=save_template(target,'Workshop',target::text||'/file.jpg','{}');
  if issue_batch(t,80,ids)<>1 then raise exception 'Issue failed'; end if;
  if issue_batch(t,80,ids)<>0 then raise exception 'Duplicate issuance'; end if;
  select id into strict cert from certificates where category='Workshop' and revoked_at is null;
  perform revoke_certificate(cert,'Test correction');
  if issue_batch(t,80,ids)<>1 then raise exception 'Reissue failed'; end if;
  if not exists(select from certificates where revision=2 and category='Workshop') then raise exception 'Missing revision'; end if;
end $$;
reset role;
select pg_temp.check_that((select count(*)=1 from email_queue where status='pending'),'one pending delivery');
set local role service_role;
do $$ declare item record; begin
  select * into strict item from claim_delivery();
  if exists(select from claim_delivery()) then raise exception 'leased twice'; end if;
  if finish_delivery(item.job,gen_random_uuid(),'sent') then raise exception 'wrong lease'; end if;
  if not finish_delivery(item.job,item.lease,'sent') then raise exception 'ack failed'; end if;
  if finish_delivery(item.job,item.lease,'sent') then raise exception 'duplicate ack'; end if;
end $$;
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000005';
do $$ begin
  begin perform * from registration_export('00000000000000000000000000000010'); raise exception 'volunteer exported';
  exception when insufficient_privilege then null; end;
end $$;
select pg_temp.check_that(not exists(select from my_attendance()),'scanner has no student records');
reset role;
insert into events(id,title,slug,category,starts_at,status) values
 ('00000000000000000000000000000234','Claim','claim','Workshop',now()+interval '1 day','published');
insert into event_registrations(id,event_id,full_name,email) values
 ('00000000000000000000000000000235','00000000000000000000000000000234','Test','fixture1@example.invalid');
insert into event_passes(registration_id,credential_digest,receipt_digest)
 values('00000000000000000000000000000235','guest-entry','guest-secret');
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';
select pg_temp.check_that((select count(*)=1 from my_attendance()),'own sessions only');
do $$ begin
  begin perform claim_guest_registration('00000000000000000000000000000235','wrong'); raise exception 'wrong token';
  exception when insufficient_privilege then null; end;
end $$;
select claim_guest_registration('00000000000000000000000000000235','guest-secret');
select pg_temp.check_that(exists(select from event_registrations where id='00000000000000000000000000000235' and user_id=auth.uid()),'claim matched');
select pg_temp.check_that((select registrations=3 and present=1 from chapter_totals()),'count active, non-demo registrations');
rollback;
