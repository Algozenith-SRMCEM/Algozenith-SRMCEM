# Proposed route map

Reconcile paths with the actual Next.js tree in D0. Preserve working links or add redirects.

| Area | Paths | Access |
|---|---|---|
| Chapter | /, /about, /team, /contact, /privacy, /terms | Public |
| Discovery | /events, /events/[slug], /resources, /announcements, /gallery, /gallery/[slug] | Public |
| Entry | /login, /community, /join | Group links require login |
| Participation | /events/[slug]/register, /passes/[id] | Event mode and ownership or valid guest receipt |
| Student | /dashboard with profile, events, passes, attendance, certificates, notifications and settings | Owner only |
| Administration | /admin with events, users, team, content, reports, audit and settings | Role scoped |
| Operations | /admin/events/[id] with participants, permissions, sessions, attendance, certificates, imports and exports | Assigned actions |
| Later | /team/[year], /projects, /achievements, /verify/[id] | By release |

No public student route. Index public content only. Present event details, live instructions and results on one durable URL. Keep restricted meeting links out of public page data.

## D4 student routes

The authenticated Home tab opens /dashboard. Events keeps /dashboard/registrations for existing links. Passes, Certificates and Profile open /dashboard/passes, /dashboard/certificates and /dashboard/profile. Secondary links open /dashboard/attendance, /dashboard/notifications and /dashboard/settings. Account deletion lives in Settings. No student ID appears in these routes. Pass status is distinct from the planned guest receipt and QR flows.
