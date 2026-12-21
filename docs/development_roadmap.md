# Development roadmap

Planning complete. [D0](d0_audit.md) merged via [PR #3](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/3). [D1](d1_setup.md) merged via [PR #4](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/4). All eight hosted D1 checks passed. [D2](d2_setup.md) merged via [PR #5](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/5). [D3](d3_setup.md) merged via [PR #6](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/6). [D4](d4_setup.md) is in review on [PR #7](https://github.com/Algozenith-SRMCEM/Algozenith-SRMCEM/pull/7). D5–D11 implementation and D12 preparation share PR #7 by co-lead request. See the [combined review and limitations](combined_review.md). No production acceptance yet. No fixed deadline. Record evidence and PR links as work proceeds.

| Phase | Branch suffix | Exit condition |
|---|---|---|
| D0 | d0-repository-stabilization | Reconcile package and README versions, audit routes and migrations, remove out-of-scope code, establish passing CI |
| D1 | d1-database-foundation | Reviewed migrations, private policies, departments and isolated fixtures tested |
| D2 | d2-authentication-permissions | Google login, private profiles, invitations, deletion and denied actions tested |
| D3 | d3-public-website | Real branding, lanyards, revised hero and Resources reviewed on phones |
| D4 | d4-student-dashboard | Private navigation, passes and empty states ready for live data |
| D5 | d5-admin-dashboard | Roles, maintenance, logs, handover and recycle bin tested |
| D6 | d6-event-management | Either lead can publish a submitted draft. See [0011 acceptance](manual_setup.md#event-review-update) |
| D7 | d7-attendance | Three methods and XLSX reconcile against a manual register |
| D8 | d8-certificates | Both template formats, eligibility, issuance and queue tested with delivery disabled |
| D9 | d9-integrations | Sheets, Forms, Gmail, community and calendar rehearsed |
| D10 | d10-content-management | Authorized editors publish resources, gallery and announcements |
| D11 | d11-pwa-optimization | Offline saved passes, performance and accessibility validated |
| D12 | d12-production-readiness | Acceptance tests, recovery drill and human review precede public launch |

Preserve approved components and deferred roadmap work. Remove unrelated LMS progress, integrated practice and obsolete dependencies only after checking references.

### D5–D7 testing fixes
PRs #7 and #8 merged. Admin navigation, event workflow and attendance scanner updates are in review. Follow [0012 acceptance](manual_setup.md#event-mode-and-attendance-fixes). Hosted session save and phone camera checks remain pending. Capacity, cancellation and guest linking acceptance remain deferred.
