# Acceptance plan

At D0 confirm the package manager and repair stale scripts. On PRs require install from lockfile, typecheck, lint, unit tests, applicable integration tests, production build and applicable Playwright flows. Record skipped checks and reasons. Treat every case below as pending.

| Fixture | Expected result |
|---|---|
| 70-person online bootcamp | Multi-session sheet reconciles, eligibility is reproducible and only eligible certificates issue |
| 50-person contest | Scanner rejects duplicate and cancelled passes. Winner certificates use approved results |
| 300-person SIH rehearsal | Pause and resume the synthetic mail queue without duplicate issuance or real sends |
| 99 of 100 seats occupied | Five simultaneous requests allocate exactly one seat |
| Controlled 100 simultaneous signups | No overbooking or duplicate email or institution-roll pair. Test on disposable data only |
| Role matrix | Both leads can approve independently. Only Chapter Lead may cancel or archive via review_event. Volunteers cannot export. Expired grants fail. Department logs stay scoped |
| Privacy | Second student cannot read first student’s data. Logout clears cached passes. Deletion bypasses recycle bin |
| Handover | Incoming admins work before outgoing access ends. Public roster history survives |
| Maintenance | Public writes stop, Super Admin recovery remains available and normal access returns after disable |

Use controlled Chapter Lead, Technical Lead, department lead, coordinator, volunteer, SRMCEM student and external student accounts plus a signed-out guest. No hardcoded bypasses.

Test Android Chrome and installed PWA, iOS Safari and installed app, desktop Chrome, Edge and Firefox. Cover 320–1920 px, keyboard, reduced motion, camera denial and offline pass access. Measure LCP below 2.5 seconds and CLS below 0.1 as targets. Validate capacity targets of 5,000 accounts and 1,000 registrations per event separately from actual traffic.

For draft questions, approval filters, overnight windows, consecutive camera scans and camera fallback, use the [D5–D7 acceptance steps](manual_setup.md#event-mode-and-attendance-fixes).
