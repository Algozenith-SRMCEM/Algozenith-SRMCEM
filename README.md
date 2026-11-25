# AlgoZenith | SRMCEM Chapter website

Next.js 15 (App Router) + TypeScript + Tailwind + Supabase (Postgres, Auth, Storage, RLS). Deploys to Vercel.

> Status: source is complete for the PRD scope but has **not been compiled or run yet** (it was written without network access). Run the checks below first and fix anything they report.

## 1. Local setup
```bash
npm install
cp .env.example .env.local      # fill in Supabase values
npm run dev
npm run lint && npm run typecheck && npm test && npm run build
npx playwright install && npm run test:e2e
```
Without Supabase env vars the public site still renders with empty states; forms and logins say the backend is not configured.

## 2. Supabase setup
1. Create a project at supabase.com. Copy URL, anon key and service-role key into `.env.local`.
2. SQL editor: run `supabase/migrations/0001_schema.sql`, then `0002_rls.sql`, then (optional, demo data) `supabase/seed.sql`.
3. Auth > URL configuration: set Site URL to your site and add `<site>/auth/callback` to redirect URLs. Keep email confirmation on.
4. Storage buckets `public-media` (images, 5 MB) and `resource-files` (private, 20 MB) are created by `0002_rls.sql`.

## 3. First admin
Register on `/register`, verify the email, then run in the SQL editor:
```sql
insert into public.admin_roles (user_id, role)
select id, 'SUPER_ADMIN' from auth.users where email = 'you@example.com';
```
Log in at `/admin/login`. Super admins grant roles at `/admin/users`. Roles: SUPER_ADMIN (all), CONTENT_ADMIN (write, optionally limited via `admin_roles.modules`), VIEWER (read-only). Enforced in server code **and** RLS.

## 4. Deploy (Vercel)
Import the repo, add the four env vars from `.env.example` (service-role key stays server-only), deploy, then set `NEXT_PUBLIC_SITE_URL` to the production URL.

## 5. Key decisions
- The PRD suggests Vite; the master prompt asks for Next.js, so Next.js was used.
- shadcn/ui is not installed. Components are small hand-written Tailwind components (`src/components/ui`); run `npx shadcn@latest init` if you want the real library.
- Public forms (join, contact, newsletter) write through server actions using the service role after Zod validation, a honeypot and a Postgres rate limiter. Anonymous users have no table access to those tables.
- No fake data: success stories, achievements, projects and the gallery render nothing until real, verified records are published. Seed rows are flagged `is_demo`.
- Admin CRUD is config-driven (`src/features/admin/modules.ts`): add a module by adding an entry.
- `blog_posts` exists in the schema, but the UI uses `announcements`.

## 6. Not done / needs your input
- **Email delivery is not wired.** Applications create an in-app admin notification only; newsletters are stored, not sent. Add Resend (or similar) before promising emails.
- Spam protection is honeypot + rate limit; add Cloudflare Turnstile for stronger protection.
- Official logos, real photos, privacy policy and terms text are placeholders.
- TanStack Table is installed but admin tables are plain server-rendered tables; sorting and column controls are not implemented.
- Event capacity is checked before insert, so two simultaneous last-seat registrations could both succeed. Add a trigger if that matters.
- PDF preview, event-capacity waitlists, certificates, quizzes and integrated DSA practice (PRD phases 2-4 extras) are not built.
- Tests: unit tests for validation and utils, plus a Playwright smoke suite. RLS and role tests need a live Supabase project and are not written.

## 7. Feature checklist
Public pages (20), auth (register, login, reset, verify), student dashboard (progress, events, teams, projects, saved resources, profile), admin (overview + chart, 20+ CRUD modules, users and roles, settings, CSV export, audit log), roadmap, competitions with teams, resources with secure download, sitemap and robots, SEO metadata: **implemented, untested**.
