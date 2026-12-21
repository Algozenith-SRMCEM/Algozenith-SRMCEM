# Database Schema & Migrations

The database runs on **PostgreSQL 17** via Supabase with **Row Level Security (RLS)** enabled across exposed tables. Schema changes are tracked sequentially in `supabase/migrations/`.

See the [fresh project runbook](d1_setup.md) for provisioning and the [manual setup checklist](manual_setup.md) for post-0010 migration acceptance steps.

## Migration History

| Migration | Summary |
|---|---|
| `0001_schema.sql` | Core schema: `pgcrypto` extension, `set_updated_at()` trigger function, profiles, events, competitions, resources, team, gallery, announcements, forms, and audit tables |
| `0002_rls.sql` | Baseline Row Level Security policies restricting staff reads/writes and protecting private student records |
| `0003_operations.sql` | Operational tables including `event_permissions` (expiring action-scoped grants: `scan`, `attendance`, `registrations`, `certificates`, `reports`) |
| `0004_identity.sql` | Identity & invitation RPCs (`invite_organizer`, `accept_chapter_invitation`), binding verified Google emails to Auth UUIDs; never trusts user-editable metadata |
| `0005_operations_console.sql` | Editorial recycle bin (`editorial_bin`) preserving underlying rows so links survive restoration |
| `0006_event_lifecycle.sql` | Revokes direct client writes on `event_registrations` and deletes on `events`; adds `cancelled_at`, `revision`, `submitted`, and `receipt_digest` for transactional registration & pass issuance |
| `0007_attendance.sql` | Grants scoped column reads on `event_sessions` and `event_permissions` for operators (`scan`, `attendance`, `certificates`) and Super Admins |
| `0008_issuance.sql` | Adds `certificate_candidates()` RPC for eligibility evaluation while blocking public access to template files and queue rows |
| `0009_delivery.sql` | Adds `lease_id` to `email_queue` and `claim_delivery()` / `finish_delivery()` RPCs for lease-based delivery (respecting `maintenance_active()`) |
| `0010_release_checks.sql` | Adds aggregate `chapter_totals()` RPC restricted to Super Admins |
| `0011_lead_review.sql` | Updates `review_event_changes()` and `review_event()` so either Chapter Lead or Technical Lead can independently approve or return submitted drafts |
| `0012_event_mode.sql` | Adds nullable `event_mode` column (`Offline`, `Online`, `Hybrid`) and trigger `event_mode_review` requiring fresh approval when an event's format changes |

## Logical Table Groups

| Group / Tables | Keys & Invariants |
|---|---|
| `profiles` | Auth UUID PK, private email, display name, photo, college, course, branch, study year, graduation year. SRMCEM roll required. Optional phone, bio, interests, social links. |
| `departments`, `academic_years`, `team_members` | Roster keyed by term and member. Public display fields are strictly separated from private `profiles`. |
| `admin_invitations`, `role_assignments`, `event_permissions` | Verified email invitation, bound account, role, department, event, explicit actions, expiry, and revocation. `admin_roles` is a read-only compatibility view for the two Super Admins. |
| `events`, `event_approvals`, `event_sessions` | Unique slug, status (`draft`, `pending_approval`, `published`, `cancelled`, `archived`), `event_mode`, seat limit, deadlines, year filter, approver, revision counter, and session windows with fixed QR digests. |
| `registration_questions`, `registration_answers` | Stable question ID per event and one answer per registration and question. |
| `event_registrations`, `event_passes` | Event, nullable `user_id` (for optional guest registration), normalized email, institution, roll, status, hashed pass credential, `receipt_digest`, and revocation timestamp. |
| `attendance_records`, `attendance_corrections`, `attendance_imports` | Unique `(session_id, registration_id)` pair. Stores source, actor, reason, previous value, and import fingerprint. |
| `certificate_templates`, `certificate_fields`, `certificate_batches`, `certificates` | Versioned template background and JSON field layout, unique issuance ID per registration/category/revision, snapshot inputs, and revocation state. |
| `email_queue`, `certificate_deliveries` | Unique delivery key, `lease_id`, attempts, next attempt timestamp, outcome, and provider reference where available. |
| `resources`, `resource_categories`, `gallery_albums`, `gallery_media`, `announcements`, `notifications` | Publication state, optional Drive URL, and owner scope for private notices. |
| `audit_logs`, `site_settings`, `editorial_bin` | Append-only action history, maintenance flag/message, and 30-day editorial recycle bin references. |

## Constraints, Indexes & Timezones

- **Duplicate Prevention:** Separate unique constraints enforce one active registration per `(event_id, normalized_email)` and per `(event_id, institution, nonempty_normalized_roll)`.
- **Seat Concurrency:** Lock the event row before counting seats inside the registration transaction.
- **Indexing:** Index upcoming events by `(status, starts_at)`, histories by user and event, and pending queue work by state and due time.
- **Timezones:** Store all timestamps in **UTC** (`timestamptz`) and format event times for display in **`Asia/Kolkata` (IST)**.

## Security, Deletion & Recovery

- **Row Level Security:** All tables exposed to PostgREST require RLS policies before exposure. Direct client mutations on `event_registrations` and direct `events` deletes are revoked; mutations flow through `SECURITY DEFINER` RPCs with `set search_path = ''`.
- **Guest Records:** Guest registrations have a nullable `user_id`. Guest ownership/claims require verified ownership checks; an unverified email never matches a guest record for deletion.
- **Account Deletion vs Editorial Bin:**
  - Deleting an Auth user cascades to their `profiles`, `role_assignments`, linked `event_registrations`, `event_passes`, `attendance_records`, and `certificates`. Audit actor references are set to `NULL`.
  - Editorial content uses `editorial_bin` for 30-day soft recovery without breaking existing links.
- **Testing:** CI runs `supabase/tests/bootstrap.sql`, all `supabase/migrations/*.sql`, `supabase/seed.sql` **twice** (verifying idempotency), and `supabase/tests/policies.sql` on PostgreSQL 17.
- **Migration Rollback Notes:** Always pair schema changes with recovery instructions. For `0011`, restore the previous app and restore the `0006` definitions of `review_event_changes` and `review_event` via `CREATE OR REPLACE` in one transaction. For `0012`, roll back the app first (the extra nullable `event_mode` column is backward-compatible); only drop `event_mode_review` and `event_mode` after backup.
