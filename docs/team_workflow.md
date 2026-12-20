# Team workflow

Codex handles implementation. Yashraj coordinates review and manually merges. Technical coordinators reproduce issues and test previews. Organizers rehearse workflows with synthetic data.

For the current batch the co-lead requested one PR. Keep D4–D11 development and D12 preparation together on PR #7. See the [combined review](combined_review.md).

Start each authorized phase on latest merged main. Use feature/dN-topic, one PR per phase and focused commits. No develop branch. Keep planning on docs/project-planning. Update the same PR after review. Wait for explicit instructions before the next phase.

Each implementation PR includes scope, commits, preview where feasible, screenshots for visual changes, migrations, recovery steps, environment names, setup reminders, automated results, known limitations and a numbered manual test. Require passing checks before merge. Never publish student lists or secrets in issues.

Record the phase, PR, review outcome and blockers in the roadmap. A preview is never the public launch.
