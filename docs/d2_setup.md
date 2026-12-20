# D2 • Connect Google and verify access

Use the existing D1 database. Keep production offline. Use controlled accounts and synthetic data only.

## One migration

Review [0004_identity.sql](../supabase/migrations/0004_identity.sql). In the Supabase SQL Editor run it once inside a transaction. Do not repeat 0001–0003 or run test fixtures. The migration adds invitation functions, scoped upload and audit policies and a trigger that blocks Auth deletion for active organizers and competition team leaders. No additional environment names are required.

## Sign-in configuration

1. Open [Supabase](https://supabase.com/dashboard) and find Authentication → Providers → Google. Copy the provider callback URL shown there.
2. In [Google Cloud](https://console.cloud.google.com/auth/clients) configure the club's consent screen. Select External to allow students outside the college. While testing add the lead and test addresses as test users. Create a Web application client with JavaScript origin `http://localhost:3000` and the copied Supabase URL as its authorized redirect URI. It normally ends in `/auth/v1/callback`.
3. In Supabase enable Google with that client ID and secret. Disable email/password, anonymous login and other providers. Allow new Google users. Do not put the Google secret in Next.js. See [Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google).
4. Under Authentication → URL Configuration use `http://localhost:3000` as Site URL and add `http://localhost:3000/auth/callback` to allowed redirects. Use the identical origin in NEXT_PUBLIC_SITE_URL. Keep the D1 project URL, publishable key and server-only secret in .env.local. Restart after edits.
5. On the reviewed branch run npm ci and npm run dev. Open [login](http://localhost:3000/login). Use the same browser for the entire flow. A new account should land on a private profile. Save the required academic fields, then check the dashboard. Do not send credentials in chat.

## Initial leadership

Confirm the actual addresses independently. Replace both example addresses before running this one-time SQL in the club project. These are pending invitations, never direct assignments. An incorrect address could grant administrator access to someone else.

```sql
insert into public.admin_invitations(email, role, department, term)
select lower(trim(v.email)), v.role::public.chapter_role, v.department, y.start_year
from (values
  ('chapter-lead@example.invalid','chapter_lead','leadership'),
  ('technical-lead@example.invalid','technical_lead','technical')
) v(email,role,department)
cross join public.academic_years y
where y.is_current and v.email not like '%@example.invalid';
```

Both leads must sign out and sign back in through [admin login](http://localhost:3000/admin/login) after invitations exist. Check /admin/users. Use that page for later invitations. The database checks verified Google identity, current term and revocation. It does not send an email. Only one active position is supported per user. To replace a lead, the other Super Admin must remain active and revoke the previous assignment first.

## Acceptance and recovery

- Student → /admin denied. Technical coordinator → resources allowed, settings and application exports denied. Photography → gallery only. Volunteer → no content tools. Assigned scanning comes in D7.
- Cancel a pending invitation before sign-in and verify it grants nothing. Revoke an active coordinator, reload the page and confirm access disappears. Check the audit history.
- Use a disposable student only. At /dashboard/settings type DELETE and confirm with the same Google identity within five minutes. Check that the Auth user and private profile disappear. External exports and unlinked guest records are outside this operation. Previously downloaded copies cannot be recalled.
- On failure stop testing, disable provider access if necessary, and review the Auth logs without sharing tokens. Revert application code by PR. Retain the deletion guard and role history during recovery. Do not rerun D1 or reset the shared project.

CI uses a simulated Auth schema and a browser without real keys. Actual Google consent, hosted identity claims, Storage and account deletion require manual verification.
