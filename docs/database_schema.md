# D1 relational model

See the [fresh project runbook](d1_setup.md). Three migrations define 48 application tables. Guest registrations have nullable account linkage. Account claims require future verified ownership checks. Waitlists are excluded.

Use role_assignments for tenure and admin_roles only as a read-only compatibility view for the two Super Admins. Each event grant references an assignment, so revocation invalidates access. Session windows and fixed QR digests live in event_sessions. Template fields are stored as JSON on certificate_templates. The following are logical groups.

| Tables | Keys and invariants |
|---|---|
| profiles | Auth UUID, private email, display name, photo, college, course, branch, study year, graduation year. SRMCEM roll required. Optional phone, bio, interests and social links. |
| departments, academic_years, team_members | Roster keyed by term and member. Public display fields separate from private profile. |
| admin_invitations, role_assignments, event_permissions | Verified email invitation, account, role, department, event, actions, expiry and revocation. |
| events, event_approvals, event_sessions | Unique slug, status, mode, seat limit, deadlines, year filter, approver, event version and session windows. |
| registration_questions, registration_answers | Stable question ID per event and one answer per registration and question. |
| event_registrations, event_passes | Event, nullable user, normalized email, institution, roll, status, hashed pass credential and revocation time. |
| attendance_records, attendance_corrections, attendance_imports | Unique session and registration pair. Store source, actor, reason and import fingerprint. |
| certificate_templates, certificate_fields, certificate_batches, certificates | Versioned background and fields, unique issuance ID, registration, category, revision and state. |
| email_queue, certificate_deliveries | Unique delivery key, lease, attempts, next attempt, outcome and provider reference where available. |
| resources, gallery_albums, gallery_media, announcements, notifications | Publication state, optional Drive URL, owner for private notices. |
| audit_logs, site_settings | Restricted append-only action history and maintenance state. |

Use separate unique constraints for active event plus normalized email and active event plus institution and nonempty normalized roll. Lock the event before counting seats. Index upcoming events by status and start, histories by user and event, pending work by state and due time. Store timestamps in UTC and display event times in Asia/Kolkata.

Enable row-level policies before exposing tables. Test guest insertion via validated server operations only. Keep student deletion distinct from 30-day content recovery. Deleting an Auth user cascades to their profile, roles, linked registrations, passes, attendance and certificates. Audit actor references become null. Unlinked guest records and external exports require separate verified handling before enabling deletion. A guest record is never matched for deletion by an unverified email.
