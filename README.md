# AlgoZenith SRMCEM

Campus technical learning community and event management platform for the **AlgoZenith SRMCEM Chapter**. Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

The platform provides a public chapter website, a private student dashboard with event passes and certificates, a role-scoped admin console, multi-method attendance tracking, certificate generation with a controlled email delivery queue, and PWA support for offline saved passes.

> **Status:** Planning is complete. D0–D3 are merged, combined D4–D12 work and subsequent D5–D7 testing fixes have been merged through PR #9, and hosted acceptance checks remain in progress. Keep public production offline until D12 acceptance is complete. See the [development roadmap](docs/development_roadmap.md) and [manual setup checklist](docs/manual_setup.md).

---

## Key Features

- **Public Website & Discovery** — Hero, philosophy, domains, events listing and detail pages, competitions, projects showcase, learning hub, interactive first-year roadmap, resources library, mentors, opportunities, gallery albums, announcements, community links, team page with interactive lanyard cards, contact, and membership application forms.
- **Google Sign-In & Private Student Dashboard (`/dashboard`)** — Google OAuth only, private student profiles (never exposed publicly), event registrations, downloadable/offline QR passes, attendance history, certificates download, notifications, project submissions, saved resources, and self-service account deletion.
- **Role-Based Admin Console (`/admin`)** — Scoped by permanent tenure (`role_assignments`) and expiring event grants (`event_permissions`). Includes content modules, membership applications, contact messages, newsletter subscribers, audit logs, annual handover operations, editorial recycle bin, maintenance mode, and CSV exports (with spreadsheet formula-injection neutralization).
- **Event Lifecycle & Dual-Lead Review** — Draft creation with custom registration questions, event modes (`Offline`, `Online`, `Hybrid`), registration modes (`both`, `guest`, `account`), eligible year filters, seat limits, cancellation deadlines, and independent approval/return by either the Chapter Lead or Technical Lead.
- **Attendance System (`/admin/attendance`)** — Per-session attendance windows supporting organizer QR scanning (camera with image-upload fallback), participant self check-in via fixed session QR, manual register updates, and XLSX/Google Sheets import with preview and idempotent replay.
- **Certificates & Controlled Delivery Queue (`/admin/certificates`)** — Upload PDF/JPG templates with JSON field layout, snapshot eligibility rules and names, issue unique revisioned IDs via `pdf-lib`, serve private authenticated downloads, and process email delivery via an opt-in, lease-based queue polled by Google Apps Script (`scripts/Delivery.gs`).
- **Maintenance Mode & Recovery** — Super Admin maintenance toggle enforced in `src/proxy.ts` (blocking non-recovery routes and returning `503` on mutations) while keeping admin/auth/recovery paths accessible.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js `^16.5.3` (App Router), React `19`, TypeScript `5.7` |
| Styling & UI | Tailwind CSS `3.4`, `lucide-react`, `recharts`, `clsx`, `tailwind-merge` |
| Forms & Validation | `react-hook-form`, `@hookform/resolvers`, `zod` `^4.6.7` |
| Backend & Auth | Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL 17, RLS |
| Documents & QR | `pdf-lib`, `qrcode`, `jsqr`, `read-excel-file` |
| Testing | Vitest `5` (unit tests with `jsdom`), Playwright (E2E smoke suite) |
| CI | GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) |

---

## Prerequisites

- **Node.js:** `>=22.13.0` (CI uses **Node 24**)
- **npm** (lockfile committed via `package-lock.json`)
- **Supabase project** (optional for a clean public UI demo; required for auth, submissions, dashboard, and admin features)
- **PostgreSQL 17 / `psql`** (optional locally; used in CI for database migration and RLS policy tests)

---

## Getting Started

### 1. Install dependencies

```sh
npm ci
```

### 2. Configure environment variables (optional for public UI demo)

For a clean public demo without backend credentials, you can skip `.env.local`. Public database lists render empty states.

For full functionality, copy [`.env.example`](.env.example) to `.env.local` and follow the [D1 Supabase setup guide](docs/d1_setup.md) and [D2 Google OAuth guide](docs/d2_setup.md).

```sh
cp .env.example .env.local
```

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous/public key |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site origin (e.g. `http://localhost:3000`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Privileged Supabase admin key for signed resource URLs, account deletion, and server operations |
| `EVENT_PASS_SECRET` | **Server-only** | Independent random secret (`openssl rand -hex 32`) used to sign event passes, receipts, and certificate download links |
| `ENABLE_CERTIFICATE_MAIL` | **Server-only** | Safety gate for `/api/delivery`; keep `false` until controlled sender is approved |
| `DELIVERY_WORKER_SECRET` | **Server-only** | Bearer secret (min 32 chars) authenticating the Apps Script delivery worker |

> Never prefix server-only variables with `NEXT_PUBLIC_`, never import them into Client Components, and never commit `.env.local`, credentials, or real student records.

### 3. Run the development server

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Stop the dev server before running `npm run build`.

---

## Scripts & Verification

| Command | Description |
|---|---|
| `npm run dev` | Starts Next.js dev server via `scripts/next-run.mjs` |
| `npm run build` | Builds the production bundle (fetches Google fonts at build time) |
| `npm start` | Serves the production build |
| `npm run lint` | Runs ESLint across the repository |
| `npm run typecheck` | Runs `tsc --noEmit` |
| `npm test` | Runs Vitest unit tests (`tests/unit/*.test.ts`) |
| `npm run test:e2e` | Runs Playwright smoke tests (`tests/e2e/smoke.spec.ts`) on `127.0.0.1:3100` |

Full local check sequence (mirrors CI **Website checks**):

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

If a compatible Chromium binary is already installed, set `CHROMIUM_PATH` to its executable. For the E2E smoke suite, build without Supabase credentials.

### Database Checks (mirrors CI **Database checks**)

CI runs migrations `0001`–`0012`, replays `supabase/seed.sql` twice for idempotency, and runs `supabase/tests/policies.sql` against PostgreSQL 17:

```sh
for file in supabase/tests/bootstrap.sql supabase/migrations/*.sql supabase/seed.sql supabase/seed.sql supabase/tests/policies.sql; do
  psql -X -v ON_ERROR_STOP=1 -h localhost -U postgres -d chapter_test -f "$file"
done
```

---

## Project Structure

```text
.
├── .github/workflows/ci.yml   # Website checks & PostgreSQL 17 DB/RLS checks
├── docs/                      # Architecture, specs, runbooks, phase checklists
├── public/                    # Static branding assets, icons, offline assets
├── scripts/
│   ├── Delivery.gs            # Google Apps Script worker for controlled certificate email
│   ├── next-run.mjs           # Wrapper script for Next.js dev/build
│   └── prepare-sql.mjs        # SQL preparation helper
├── src/
│   ├── proxy.ts               # Next.js 16 request proxy (session refresh, auth & maintenance gate)
│   ├── app/                   # App Router pages, layouts, and HTTP route handlers
│   │   ├── admin/             # Admin panel (/admin/*), login, and CSV exports
│   │   ├── api/               # /api/certificate and /api/delivery route handlers
│   │   ├── auth/callback/     # Google OAuth callback & account deletion confirmation
│   │   ├── dashboard/         # Private student dashboard (/dashboard/*)
│   │   └── ...                # Public routes (events, resources, learning, team, gallery, etc.)
│   ├── components/            # Shared UI, cards, forms, layout, and page sections
│   ├── config/site.ts         # Navigation, footer links, domains, philosophies, roadmap data
│   ├── features/              # Domain modules & server actions (admin, attendance, auth, certificates, competitions, dashboard, events, forms, learning)
│   ├── lib/                   # Supabase clients, permissions, rate limiting, data loaders, Zod schemas, utils
│   └── types/                 # Shared TypeScript types
├── supabase/
│   ├── migrations/            # Sequential SQL migrations (0001_schema.sql – 0012_event_mode.sql)
│   ├── seed.sql               # Idempotent synthetic demo seed
│   ├── verify.sql             # Verification queries
│   └── tests/                 # Bootstrap & RLS policy test suite
└── tests/
    ├── unit/                  # Vitest unit tests
    └── e2e/                   # Playwright smoke tests
```

---

## Documentation Index

Start with [`docs/master_context.md`](docs/master_context.md) for project decisions and the reading order.

| Area | Document |
|---|---|
| Plan & Status | [Master context](docs/master_context.md) · [Development roadmap](docs/development_roadmap.md) · [PRD requirements](docs/prd_requirements.md) · [Future roadmap](docs/future_roadmap.md) |
| Architecture & APIs | [Architecture](docs/architecture.md) · [Database schema](docs/database_schema.md) · [API & actions spec](docs/api_spec.md) · [Sitemap](docs/sitemap.md) · [User flows](docs/user_flows.md) |
| Design & Security | [Design](docs/design.md) · [Roles & permissions](docs/roles_permissions.md) · [Security & privacy](docs/security.md) |
| Core Systems | [Attendance system](docs/attendance_system.md) · [Certificate system](docs/certificate_system.md) · [Integrations](docs/integrations.md) |
| Setup & Operations | [Manual setup checklist](docs/manual_setup.md) · [D0 audit](docs/d0_audit.md) · [D1 DB setup](docs/d1_setup.md) · [D2 Auth setup](docs/d2_setup.md) · [D3 public site](docs/d3_setup.md) · [D4 dashboard](docs/d4_setup.md) |
| Quality & Release | [Testing plan](docs/testing_plan.md) · [Deployment & recovery](docs/deployment.md) · [Team workflow](docs/team_workflow.md) · [Combined review](docs/combined_review.md) |

---

## Contributing & Workflow

See [`AGENTS.md`](AGENTS.md) and [`docs/team_workflow.md`](docs/team_workflow.md) before making changes:

- Work one approved phase at a time from current `main`, using a dedicated branch and PR with focused commits.
- Never push directly to `main` or merge your own PR; the co-lead reviews, tests, and merges.
- Preserve the public visual theme, interactive team lanyard rail, and learning tabs moved under Resources.
- Document schema changes together with rollback/recovery steps, and test success, rejection, and retry paths.
- Keep secrets server-side and keep real student data out of fixtures, logs, screenshots, and previews.
