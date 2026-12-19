# Deployment and recovery

Target [Vercel](https://vercel.com/legal/terms) only if the chapter and GitHub collaboration arrangement qualify at ₹0. Recheck [Supabase limits](https://supabase.com/pricing) and [inactivity](https://supabase.com/kb/faqs/platform/free-project-pausing). If the hosting conditions fail, return to the co-lead before choosing another provider.

## Before D12

Use restricted PR previews wherever feasible. Keep automatic public production releases from main disabled until launch. Test with controlled identities and synthetic data. Never give untrusted previews service credentials. If safe live access is impossible, preview the UI with fixtures and run authenticated checks separately.

## Release after D12 acceptance

1. Confirm required CI, manual review, restored backup test and latest merged commit.
2. Verify production URL, OAuth callbacks, storage policies, mail sender and maintenance recovery. Remove demo data.
3. Validate actual content, privacy notices, metadata, social previews, favicon, canonical URLs, robots and public-only sitemap. Check private pages are excluded from indexing.
4. Promote the reviewed build. Smoke-test public discovery, sign-in, a controlled registration and cancellation. Submit the sitemap to Search Console when ownership is verified.

## Recovery

Super Admin enables maintenance, pauses background delivery and records affected batches. Restore the last compatible application version. Check schema compatibility before any database restoration. Reconcile registrations, deletions and sent mail before reopening. Test one controlled event.

Keep restricted encrypted weekly database exports, pre-event registration snapshots, post-event attendance and issuance exports and immutable template copies. Rehearse recovery each semester. Confirm database availability ahead of every event.
