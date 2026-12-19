# D0 audit • 19 December 2026

[PR #3](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/3) starts at main 5b44295. The co-lead reviews and merges. No database was connected.

## Baseline and fixes

- The lockfile resolved Next 16.5.3. The README described 15. The next lint command failed and ESLint 4 was incompatible. The flat config now loads Next core web vitals and TypeScript rules. Removed unused TanStack Table, Framer Motion and Testing Library dependencies.
- Strict checking initially produced 15 diagnostics across cookie callbacks and Zod 4 error messages. The resolver now handles Zod 4. Unconfigured auth checks return signed-out status. The Next proxy replaces the deprecated middleware entry.
- Preserved the hero, roadmap, saved resources, contests and badge rail. Removed fabricated fallback portraits, two obsolete pages, progress actions, weekly challenge widgets, admin modules and obsolete seed and policy references. The 38 remaining page files include legacy authentication and planned community features.
- The initial SQL now defines 30 tables. Six unused LMS and challenge tables were removed from the unapplied baseline. No DROP operation or remote migration ran. For any previously provisioned instance, compare the schema and plan a forward migration before D1. Do not replay initial migrations over existing data.

## Evidence

Clean npm install from lockfile, ESLint, TypeScript, eight unit tests, production build and five Chromium smoke tests passed locally on Node 24. The browser CDN rejected the download here, so Playwright used a temporary npm-distributed Chromium executable via CHROMIUM_PATH. CI installs its own browser. No live login, email, storage or SQL policy tests ran.

## Follow-up by phase

- D1 — Review all policies before applying. The current profile policy allows teammate row reads. Restrict private fields and test with separate users. Add guest linkage and scoped roles. Existing drafts assume authenticated registrations and support waitlists.
- D2 — Replace legacy password routes and three-role checks with Google and the approved permission matrix. Do not bootstrap real admins with the old flow.
- D3 — Move learning tabs to Resources, reconcile team sections and add approved portraits. Validate badge motion, touch and keyboard with actual populated cards.
- D6 — Replace the separate capacity check and insert with an atomic transaction. Rehearse competing claims for the final seat.
- D11–D12 — Recheck dependencies including deprecated ESLint 9 and Recharts 2, hosting eligibility, privacy notices, accessibility and recovery. Keep previews free of production secrets.

## Review and recovery

Require Website checks on main once available. Test the routes in the PR and confirm reviewer ownership. No new app environment variables. If the baseline must be rolled back, revert the PR in a new reviewed branch and reinstall from its lockfile. No database rollback is needed for this change.
