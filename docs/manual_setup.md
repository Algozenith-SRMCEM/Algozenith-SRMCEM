# Manual checklist by phase

Start with the [combined review checklist and migration probe](combined_review.md). Record completion in the relevant PR. Never post credentials or participant data.

- [x] D0 — GitHub installation verified by branch and PR creation.
- [ ] D0 — Confirm reviewers and require Website checks on main.
- [ ] D1 — Follow the [fresh database runbook](d1_setup.md). Create the club-controlled Supabase project. Review schema and recovery, apply migrations and configure server secrets using the audited environment example.
- [ ] D2 — Follow the [Google setup guide](d2_setup.md). Configure Google OAuth callbacks, bootstrap both Super Admins and prepare controlled identities for each role.
- [ ] [D3](d3_setup.md) — Supply approved portraits, roster, real event copy and links. Verify both supplied logos and lanyard interactions.
- [ ] [D4](d4_setup.md) — Test each student account on mobile and confirm no public profiles.
- [ ] D5 — Rehearse role transfer, log visibility and maintenance recovery.
- [ ] D6 — Test both registration modes, year filters, approval and cancellation.
- [ ] D7 — Scan with multiple phones and compare with a manual register.
- [ ] D8 — Provide PDF and JPG examples plus anonymized rows. Review long names and print output.
- [ ] D9 — Authorize Sheets, review Apps Script permissions and test delivery to controlled inboxes.
- [ ] D10 — Check public album permissions, contact details and announcements.
- [ ] D11 — Install the PWA, save a pass, test offline and log out.
- [ ] D12 — Verify hosting eligibility, backups, privacy review, production settings and final acceptance before launch.

## Event review update

After 0010 apply [0011](../supabase/migrations/0011_lead_review.sql) in Supabase SQL Editor before updating the app. The original combined installer stops at 0010. No new environment variables. Existing pending drafts stay pending.

Test with both leads independently. Return a submitted draft, add a required question using Add question, verify the saved count after refresh, submit, approve and confirm the public form requires the answer. Check a coordinator cannot approve. Only the Chapter Lead should see cancellation and archive controls. A lead can approve their own submission.

Recovery: pause review, restore the previous app and replace both function definitions (review_event_changes and review_event) with their 0006 versions using CREATE OR REPLACE in one transaction. Keep triggers, grants and audit history intact. Review any intervening publications separately.
