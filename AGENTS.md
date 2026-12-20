<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AlgoZenith SRMCEM

Read [master context](docs/master_context.md), the current milestone and its manual checklist before editing. Planning is complete. Check docs/development_roadmap.md for current progress. Each phase needs an explicit start instruction. Work one approved phase at a time from current main. Use one branch and one PR per phase with focused commits. Never push directly to main or merge. The co-lead reviews, tests and merges. Resolve review feedback in that PR and wait for the next instruction.

Preserve the public theme, team lanyard interactions and learning tabs moved to Resources. Use typed App Router components, server-side validation and scoped database policies. Prefer the existing UI components. Keep secrets server-side and real student data out of fixtures, logs and previews. Document schema changes and recovery together. Test success, rejection and retry paths.

Update the milestone record and affected specifications in each PR. Report the branch, commits, PR, preview, exact checks and results, untested cases, environment variable names only, migrations, manual steps, test instructions and outstanding risks. Never mark work complete solely because source exists.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
