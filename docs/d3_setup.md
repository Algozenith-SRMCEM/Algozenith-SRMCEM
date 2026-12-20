# D3 public website review

[PR #6](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/6) targets main from feature/d3-public-website. No migration or new environment variables. Keep D2 Google and Supabase configuration for authenticated checks. No deployment required.

## Local checks

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, then `npm run test:e2e` with Playwright Chromium installed. Local checks passed with 13 unit tests and 7 browser tests. The browser suite runs without Supabase. A separate 360px Chromium check used 22 temporary cards to flip with Enter and tap back. No sample profiles are published.

## Co-lead review

Run `npm run dev` and open http://localhost:3000. For physical phone testing use an approved HTTPS preview with D2 callback URLs configured.

- [ ] Check the chapter wordmark, college crest, menu, both home actions and Resources tabs on a phone. Check keyboard arrows, reduced motion and horizontal scrolling within code blocks.
- [ ] Supply approved roster and portraits. Use published team_members with position, section, department and approved public details. Use public Supabase storage portraits. Photography is separate from Creative. Faculty Coordinator is a display section only. Verify dragging, flipping, filtering, alumni and missing photos. Never use private profile data as a fallback.
- [ ] Review approved event descriptions, dates, gallery credits and official social links. Confirm upcoming published events appear first and empty showcases stay hidden.
- [ ] In admin settings use the existing authenticated-only whatsapp_url for one HTTPS WhatsApp invite or a JSON object with year keys 1 through 5 and invite URLs as values. Example shape only — `{"1":"https://chat.whatsapp.com/REPLACE_ME"}`. Clear the field to withdraw invites. Never paste live links into GitHub. Each signed-in student can select any year.
- [ ] As a guest, check /community redirects to Google login. Sign in, complete the profile if prompted, check group links, sign out and retry. Confirm /join is separate and grants no role. Review with the chapter before accepting applications.

Merge manually after review and successful CI. To roll back, revert the PR and restore the previous private setting if changed. Wait for separate D4 approval.
