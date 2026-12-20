# D4 student dashboard review

Historical D4 baseline. The [combined review](combined_review.md) supersedes setup and feature limitations below.

[PR #7](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/7) targets main from feature/d4-student-dashboard. No new migrations, variables or deployment. Keep the [D2 configuration](d2_setup.md), including server-only SUPABASE_SERVICE_ROLE_KEY for pass status. If it is missing, active registrations display “Pass status unavailable”. Never expose the key to browsers.

## Local verification

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e` with Playwright Chromium installed. Local checks passed with 17 unit tests and 8 browser tests including signed-out redirects. A separate local mock service supplied synthetic data to Chromium at 360px. All eight screens fit without horizontal page overflow. This exercise did not test hosted Google sign-in or database isolation.

## Co-lead checks before merging

Run `npm run dev` and open http://localhost:3000/dashboard. Use a configured HTTPS preview for a physical phone. Use two approved test accounts in separate browser profiles. Avoid real student records.

- [ ] Guest visits to each [student route](sitemap.md) lead to login. No profile has a public URL.
- [ ] With account A, complete the profile, save a resource, and visit every tab. Confirm the bottom bar works with touch and the keyboard. Open Passes in one tap. Review the account deletion confirmation in Settings without submitting.
- [ ] With disposable records for A, check event order, deadline visibility, issued and revoked pass labels, attendance, certificate revisions and notification read state. Verify cancelled events no longer show active registrations after cancellation is recorded. Check notification read persists after reload.
- [ ] With account B, including an organizer if possible, verify A’s records are absent from pages and responses. Verify B cannot change A’s notification. Log out, revisit each route and check browser Back.
- [ ] Check empty states with a new account. Switch offline, reconnect, and retry a failed read. A failed read must not claim there are zero records.

Pass status comes from a server-only lookup filtered by owned registration IDs and the signed-in user. No pass digest or QR is returned. D6 handles issuance and the full cancellation lifecycle. D7 adds attendance collection, D8 adds PDF delivery and D11 adds offline saved passes. The current attendance list shows the recorded timestamp per entry. Session names are not exposed by the current student policy.

Merge manually after review and green CI. To roll back, revert the PR. No database rollback is needed. Wait for separate approval before D5.
