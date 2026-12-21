# HTTP Route Handlers & Server Actions

All inputs are validated on the server with **Zod**. The acting user is always derived from the verified Supabase session cookie (never from client-supplied IDs or metadata). Database RLS and `SECURITY DEFINER` RPCs enforce authorization independently of UI visibility.

---

## HTTP Route Handlers (`src/app/**/route.ts`)

| Method & Path | Auth | Behavior & Status Codes |
|---|---|---|
| `GET /auth/callback` | Google OAuth `code` | Exchanges OAuth code for session; requires `provider === "google"` and confirmed email. Handles verified account deletion when `delete` nonce matches `delete-intent` cookie. Claims pending invitations via `accept_chapter_invitation()` RPC. Redirects incomplete profiles to `/dashboard/profile`. |
| `GET /resources/[id]/download` | Public (RLS: `published` only) | Redirects to `external_url`, or creates a 60s signed URL from private `resource-files` bucket via admin client. Returns `404` if missing/unpublished, `503` if unavailable. |
| `GET /dashboard/certificates/[id]` | Authenticated owner | Verifies non-revoked certificate belongs to `user.id`. Renders PDF via `certificatePdf()`. Returns `401` (unauthenticated), `404` (invalid/unauthorized/revoked), `503` (generation error), or `200 application/pdf` with `Cache-Control: private, no-store`. |
| `GET /admin/export/applications` | `SUPER_ADMIN` | Exports `membership_applications` as CSV with formula-injection neutralization and writes an `audit_logs` entry. Returns `403` otherwise. |
| `GET /admin/export/events/[id]` | Authorized via `registration_export` RPC | Exports event registrations as CSV (`Cache-Control: private, no-store`) with formula-injection neutralization. Returns `403` on missing auth, invalid UUID, or RPC denial. |
| `POST /api/certificate` | Signed download token (body: `id.expires.hmac`) | Verifies expiration and HMAC signature (`EVENT_PASS_SECRET`, `timingSafeEqual`). Streams `application/pdf` with `Cache-Control: private, no-store`, or `404 Unavailable`. Tokens arrive via URL fragment on `/certificate-download` so they stay out of server logs. |
| `POST /api/delivery` | `Authorization: Bearer <DELIVERY_WORKER_SECRET>` | Disabled (`403`) unless `ENABLE_CERTIFICATE_MAIL === "true"`, secret ≥ 32 chars, signing ready, and `NEXT_PUBLIC_SITE_URL` is `https://`. Supports `{ action: "claim" }` (`claim_delivery()` RPC → returns `200` JSON with PDF base64 + fragment link, `204` empty, or `503`) and acknowledgement `{ job, lease, result: "sent" \| "review" }` (`finish_delivery()` RPC → `204` or `409`). |

---

## Server Action Modules (`src/features/*/`)

| Domain | File | Exported Actions | Purpose |
|---|---|---|---|
| **Auth** | `src/features/auth/actions.ts` | `signIn(next)`, `signOut()`, `deleteAccount(form)` | Google OAuth initiation, sign-out, and re-authenticated account deletion intent |
| **Forms** | `src/features/forms/actions.ts` | `submitApplication(input)`, `submitContact(input)`, `subscribeNewsletter(input)` | Public form submissions with Zod validation and rate limiting |
| **Forms (Dashboard)** | `src/features/forms/dashboardActions.ts` | `updateProfile(input)`, `setRoadmapStage(stage)`, `submitProject(input)` | Student profile updates, roadmap stage selection, and project submissions |
| **Events** | `src/features/events/actions.ts` | `registerForEvent(input, nonce, guest)`, `cancelRegistration(registrationId, receipt?)` | Transactional event registration (account or guest) with idempotent `nonce` and cancellation with pass revocation |
| **Events (Claim)** | `src/features/events/claim.ts` | `claimGuest(form)` | Claims a guest registration for a verified account |
| **Competitions** | `src/features/competitions/actions.ts` | `createTeam(input)`, `addTeamMember(input)` | Competition team creation and roster management |
| **Learning** | `src/features/learning/actions.ts` | `toggleSavedResource(resourceId)` | Saves/unsaves a resource in the student's dashboard |
| **Admin (CRUD)** | `src/features/admin/actions.ts` | `saveRecord(moduleKey, id, formData)`, `setStatus(moduleKey, id, status)`, `deleteRecord(moduleKey, id)`, `saveSettings(formData)` | Role-scoped CRUD over modules defined in `src/features/admin/modules.ts` and maintenance settings |
| **Admin (Access)** | `src/features/admin/invitations.ts` | `manageAccess(form)` | Organizer invitations, role assignments, revocations, and expiring event grants |
| **Admin (Ops)** | `src/features/admin/operations.ts` | `operate(form)` | Operational actions (recycle bin restore, handover, administrative controls) |
| **Admin (Review)** | `src/features/admin/review.ts` | `review(id, revision, decision)`, `addQuestion(id, form)`, `saveMeeting(id, form)` | Dual-lead event approval/return with stale-revision rejection, draft registration questions, and meeting link updates |
| **Attendance** | `src/features/attendance/actions.ts` | `createSession(form)`, `manageSession(form)`, `scan(session, code)`, `manual(form)`, `importRows(session, input, source)` | Session lifecycle, QR scan check-in, manual register edits with reason, and idempotent XLSX/Sheets import |
| **Certificates** | `src/features/certificates/actions.ts` | `uploadTemplate(form)`, `issue(form)`, `revoke(form)` | Template upload, batch snapshot issuance, and certificate revocation |

---

## Error & Idempotency Conventions

- **Status Codes:** `401` unauthenticated, `403` forbidden / disabled, `404` missing or unavailable (kept generic for guest/signed token failures), `409` conflict / stale lease, `422` validation failure, `429` rate-limited, `503` maintenance or temporary generation error.
- **Idempotency:** Repeated requests carrying the same registration `nonce` never allocate an extra seat. Repeated attendance scans or spreadsheet imports never create duplicate attendance rows for the same `(session_id, registration_id)`.
- **Maintenance Mode:** When active, `src/proxy.ts` blocks non-GET/HEAD requests on non-recovery routes with `503 Maintenance in progress` and `Retry-After: 300`.
