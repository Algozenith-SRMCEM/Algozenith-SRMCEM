# AlgoZenith SRMCEM

Next.js 16 App Router, TypeScript, Tailwind and Supabase. Start with the [project plan](docs/master_context.md), [milestones](docs/development_roadmap.md) and [D0 audit](docs/d0_audit.md).

## Run locally

Use Node 24 and npm. For a public demo, start from a clean checkout without environment files. Public database lists show empty states. Sign-in and submissions require a configured backend.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Stop the dev server before building. Next fetches Google fonts at build time.

## Verify a change

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

The smoke suite starts the production build on 127.0.0.1 port 3100. Build without Supabase credentials. If a compatible local browser is already available, set CHROMIUM_PATH to its executable. For manual production checks run npm start after the build.

## Deployment status

D1 adds a [fresh Supabase setup guide](docs/d1_setup.md) and database CI. Keep production offline until D12. Database setup starts in D1. Read [manual steps](docs/manual_setup.md) before configuring .env.local from .env.example. Keep SUPABASE_SERVICE_ROLE_KEY server-only. Never commit credentials or real student records.
