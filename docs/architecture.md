# Architecture

AlgoZenith SRMCEM is a full-stack **Next.js 16 (App Router)** application backed by **Supabase** (Google OAuth, PostgreSQL 17 with Row Level Security, and private/public Storage buckets). It is designed to operate within ₹0 hosting tiers for typical chapter events (80 offline / 100 online) while remaining rehearsable for 300-person events.

## System Overview

```mermaid
flowchart LR
  User["Browser / PWA"] --> Proxy["Next.js Proxy (src/proxy.ts)"]
  Proxy --> App["App Router Pages & Layouts"]
  Proxy --> Actions["Server Actions (src/features/*)"]
  Proxy --> Routes["Route Handlers (/api, /auth, exports, downloads)"]
  App --> SupaSSR["Supabase SSR Client (RLS-scoped)"]
  Actions --> SupaSSR
  Actions --> SupaAdmin["Supabase Admin Client (server-only)"]
  Routes --> SupaSSR
  Routes --> SupaAdmin
  SupaSSR --> PG["PostgreSQL 17 + RLS + RPCs"]
  SupaAdmin --> PG
  SupaAdmin --> Storage["Supabase Storage"]
  GAS["Apps Script Worker (scripts/Delivery.gs)"] -->|"Bearer DELIVERY_WORKER_SECRET"| Delivery["POST /api/delivery"]
  Delivery --> SupaAdmin
```

## Request Lifecycle & Proxy (`src/proxy.ts`)

Next.js 16 uses `src/proxy.ts` (instead of legacy `middleware.ts`) to delegate matching requests to `updateSession` in `src/lib/supabase/middleware.ts`. Static assets, icons, `sw.js`, `offline.html`, and `manifest.webmanifest` are excluded via the matcher.

1. **Public Demo Mode:** If `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is unset, requests pass through without hitting Supabase. Public pages render empty states gracefully.
2. **Session Refresh & Auth Gate:** Refreshes auth cookies via `@supabase/ssr` and calls `supabase.auth.getUser()`. Unauthenticated requests to `/dashboard/*` redirect to `/login?next=...`, and `/admin/*` (excluding `/admin/login`) redirect to `/admin/login?next=...`.
3. **Maintenance Mode Gate:** For non-recovery paths, invokes the `maintenance_active` RPC. When enabled, `GET`/`HEAD` requests redirect to `/maintenance`, and mutating requests receive `503 Service Unavailable` with `Retry-After: 300`. Recovery paths (`/admin`, `/admin/*`, `/auth/callback`, `/login`, `/dashboard/profile`, `/maintenance`) remain accessible so Super Admins can manage recovery.

## Application Layers

| Layer | Location | Responsibility |
|---|---|---|
| Public Pages | `src/app/` | Marketing/discovery pages, events, competitions, resources, learning hub, roadmap, gallery, team lanyard rail, announcements, contact, join |
| Auth Routes | `src/app/login/`, `src/app/auth/callback/` | Google OAuth initiation, code exchange, invitation claiming (`accept_chapter_invitation`), profile completeness redirect, and verified account deletion |
| Student Dashboard | `src/app/dashboard/` | Private authenticated view for registrations, passes (with offline save), attendance, certificates, notifications, projects, and profile |
| Admin Panel | `src/app/admin/(panel)/` | Role-scoped CRUD modules (`src/features/admin/modules.ts`), event review, attendance console, certificate issuance, user/role management, operations, and settings |
| Route Handlers | `src/app/**/route.ts` | Binary/PDF streaming, CSV exports, signed storage redirects, OAuth callback, and the delivery worker API |
| Server Actions | `src/features/*/actions.ts` | First-party mutations validated with Zod and authorized against session + PostgreSQL RLS/RPCs |
| Shared Libraries | `src/lib/` | Supabase clients (`client.ts`, `server.ts`, `admin.ts`, `auth.ts`, `middleware.ts`), role access mapping (`permissions.ts`), validation schemas (`validations/`), rate limiting (`rate-limit.ts`), and utilities |

## Supabase Clients & Trust Boundaries

- **`src/lib/supabase/client.ts`** — Browser client using anon key (public read or user-scoped RLS operations).
- **`src/lib/supabase/server.ts`** — Per-request SSR client forwarding Next.js cookies; all queries are enforced by PostgreSQL Row Level Security.
- **`src/lib/supabase/admin.ts`** — Server-only client using `SUPABASE_SERVICE_ROLE_KEY`. Bypasses RLS; strictly limited to trusted server operations such as creating short-lived signed Storage URLs, account deletion via `auth.admin.deleteUser`, and delivery queue processing.
- **Role Resolution (`src/lib/permissions.ts` & `src/lib/supabase/auth.ts`)** — Never derives authority from user-editable metadata or public team designations. Super Admin access is restricted to active `chapter_lead` and `technical_lead` assignments. Content Admins (`department_lead`, `coordinator`) receive department-scoped modules, and `volunteer` receives scanner-only access (`VIEWER`).

## Core Subsystem Designs

### Event Registration & Pass Signing
- Capacity checks, duplicate prevention, deadlines, and pass issuance occur inside PostgreSQL transactions/RPCs (`0006_event_lifecycle.sql`). Direct client writes to `event_registrations` are revoked.
- Pass credentials, cancellation proofs, session check-in codes, and expiring certificate download tokens are HMAC-signed server-side using `EVENT_PASS_SECRET` (`src/features/events/credentials.ts`).

### Attendance Operations
- Supports organizer camera QR scanning (`jsqr` with file-upload fallback), fixed session QR self check-in (no geolocation collection), manual register updates, and XLSX/Sheets import (`read-excel-file`).
- Server validates the active session window, registration ownership, and writes idempotently per `(session_id, registration_id)`.

### Certificates & Durable Delivery Queue
- Certificate templates (PDF/JPG) and field layout metadata are stored versioned in Supabase; PDFs are rendered on demand via `pdf-lib` (`src/features/certificates/pdf.ts`) from immutable rendering snapshots rather than persisting every generated PDF file.
- Email delivery uses a lease-based PostgreSQL queue (`email_queue`, `0009_delivery.sql`). The external Google Apps Script worker (`scripts/Delivery.gs`) polls `POST /api/delivery` with a Bearer secret (`DELIVERY_WORKER_SECRET`) only when `ENABLE_CERTIFICATE_MAIL=true`. Ambiguous sends are routed to manual review rather than blindly retried.
- Download links placed in emails carry signed tokens in the URL fragment (`#id.expires.token`) so tokens do not appear in server access logs; `/certificate-download` reads the fragment client-side and `POST`s it to `/api/certificate`.

### PWA, Offline & Security Headers
- `src/app/manifest.ts` defines the web app manifest; offline support caches public assets and explicitly saved passes only (never private admin/account API responses).
- `next.config.mjs` sets:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `experimental.serverActions.bodySizeLimit: "25mb"`
  - Dynamic `images.remotePatterns` scoped to `NEXT_PUBLIC_SUPABASE_URL` public storage path.

## Deployment & Analytics

- **Analytics:** Internal Supabase aggregate RPC (`chapter_totals()`, restricted to Super Admins). Counts confirmed/attended registrations once and excludes cancellations and demo records.
- **Media:** Gallery highlights are compressed in Supabase Storage; full albums link out to Google Drive.
- **Hosting:** Targets Vercel if eligible within ₹0 limits and one shared Supabase project. No public production launch before D12 acceptance. See [deployment and recovery](deployment.md).
