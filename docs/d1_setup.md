# D1 • Set up the chapter database

[PR #4](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/4) targets a **fresh Supabase project only**. D0 had no deployed database. D1 revises the initial schema and policies in place and adds a third migration. A merged PR does not provision Supabase.

## Club administrator

1. Review both GitHub checks and merge manually. On main require **Database checks** alongside **Website checks**. The tests run on synthetic data without cloud credentials.
2. Sign in at [Supabase](https://supabase.com/dashboard) with a club-controlled account. Create a free project, for example `algozenith-srmcem`. Select a nearby available region. Store the database password in the club password manager. Keep the project free of real student records during setup.
3. Check that no earlier app migrations, tables, buckets or student data exist. If any exist, stop here. Export a backup, compare schemas and plan a forward migration. Never reset an existing project to make these scripts run.
4. From the merged repo, open SQL Editor in that project. Run these files once, in order, each in its own transaction. Add `begin;` before and `commit;` after each file when running manually. Stop on any error.

   - [0001_schema.sql](../supabase/migrations/0001_schema.sql) creates the chapter tables, profile trigger, RLS and reference records.
   - [0002_rls.sql](../supabase/migrations/0002_rls.sql) adds access rules, public-media and resource-files.
   - [0003_operations.sql](../supabase/migrations/0003_operations.sql) adds attendance, issuance, delivery and private storage.

5. Run [verify.sql](../supabase/verify.sql) separately. Expect one row with eight true values. This checks structure and permissions. A real Google login and Storage API upload rehearsal remain separate checks. Never run `supabase/tests/bootstrap.sql`, policy fixtures or `seed.sql` in the shared project.
6. Copy `.env.example` to `.env.local` locally. From the project connection details and API Keys settings populate the names below. Never paste values into GitHub, screenshots or chat. Restart the dev server with `npm run dev`.
7. Check public discovery at /events and /resources. Empty lists are expected, and the website can also show them on a failed query. Use the SQL check as evidence. Configure Google OAuth and initial administrators in D2. No role bootstrap or public deployment in D1.

| Local variable | Value |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Project API URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Publishable key or legacy anon key |
| NEXT_PUBLIC_SITE_URL | http://localhost:3000 |
| SUPABASE_SERVICE_ROLE_KEY | Server-only secret key or legacy service role key. Never put it in the browser or untrusted previews. |

Keep the server key restricted to trusted operators. Developers without it can still test public reads. Verify keys with [Supabase's key guide](https://supabase.com/docs/guides/api/api-keys). Read [RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security) before editing policies.

## What to expect

- Six departments, Photography managed by Creative, and the assumed 2026–27 term. Changing the current term does not transfer permissions.
- Only public-media is public. Limit images to 5 MiB, resource files and certificate backgrounds to 10 MiB, and private XLSX imports to 5 MiB. Keep portraits intended for publication separate from personal documents.
- The role bridge is read-only. Until D2, scoped organizers cannot use the legacy dashboard. The old password screens are not the planned login flow. Meeting URLs moved out of the public event payload. Participant delivery is due in D6.
- Server-only operations require their own future authorization and validation. A service key bypasses row policies. Guest claims, last-seat locking, attendance workflows and email delivery are not active.

## Recovery and tests

If a migration fails, roll back that transaction and check which earlier files committed. Correct the failing step before proceeding. Keep the project private. A code revert does not revert cloud SQL. For a used database prepare a reviewed forward fix or restore a verified backup into a separate environment.

CI starts a new PostgreSQL 17 service, supplies minimal Auth and Storage stand-ins, runs all migrations, applies the demo seed twice and rolls back synthetic test records. The local D1 checks used PGlite with pgcrypto and the same SQL fixtures. These tests do not simulate hosted Auth, Storage delivery or a live browser session with Supabase.
