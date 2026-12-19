# Architecture

Next.js App Router serves public pages and the PWA. TypeScript server actions handle first-party forms. Route handlers serve downloads and integration calls. Validate with Zod. Use React Hook Form, Tailwind and existing components. Prefer server rendering for private data and revalidate public event pages after publication.

Supabase provides Google sign-in, PostgreSQL and storage. Use one shared cloud project initially. Isolate test records, use controlled accounts and suppress external effects. Run destructive migration tests only on disposable fixtures. Never pass production credentials to untrusted previews.

Keep seats, duplicate checks and registration in one database transaction. A separate durable queue handles issuance and email. Use claimed jobs with leases and bounded retries. Store immutable template versions and rendering inputs so pdf-lib can recreate files without storing every PDF.

Use Supabase aggregates for analytics. Count confirmed and attended registrations once, exclude cancellations and demo records. Keep gallery highlights compressed and full albums on Drive. Cache public assets and explicitly saved passes only. Deployment targets Vercel if eligible within ₹0. No public launch before D12.
