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

## Event mode and attendance fixes

Apply [0012](../supabase/migrations/0012_event_mode.sql) once after 0011 before using the new editor. This adds a nullable event_mode column and a trigger to require approval when the format changes. Existing events keep their venue. Choose a mode the next time you edit one. No new environment variables. Keep the existing EVENT_PASS_SECRET unchanged.

1. As a lead create a draft with two questions, including a required multiple choice prompt. Check both after refresh. If question insertion fails the saved draft remains and the editor asks you to add the questions again.
2. Submit, filter by Pending approval, publish, then change mode and verify fresh approval is required. Check the public deadline in IST, location and remaining seats in a signed-out window.
3. In Attendance try an earlier closing time, then correct the date without retyping the name. Save an open window and check that the register opens. Start camera over HTTPS or localhost. Scan two synthetic passes, remove the first for two seconds and retry it. Expect one row per registration. Check camera denial, upload fallback, stopping, tab switching and window close. Only share the self check-in QR with registered students during the session.
4. Roll back the app first if needed. The previous editor can run with the extra nullable column. Preserve the column for existing data. For full removal after backup, drop the event_mode_review trigger on public.events, then public.event_mode_review() and the event_mode column in a single transaction.
