# Team Roster Collection Template

Use [team_roster_template.csv](team_roster_template.csv) in **Excel** or **Google Sheets** to collect approved organizing team details before entering them into `/admin/team`.

> **Privacy rule:** Do **not** commit a filled-in copy containing real student records or unpublished photo links to GitHub. Keep filled sheets in a restricted club Drive folder and remove the `[EXAMPLE]` rows before entering real members.

## Column Guide

Matches the `team_members` fields defined in [modules.ts](../../src/features/admin/modules.ts):

| Column | Required | Notes / Allowed Values |
|---|---|---|
| `full_name` | Yes | Public display name |
| `designation` | Yes | Role title shown on the card (e.g. `Chapter Lead`, `Technical Coordinator`) |
| `section` | Yes | One of: `Chapter Leadership`, `Technical Team`, `Event Management`, `Public Relations`, `Content, Design and Social Media`, `Photography`, `PR and Marketing`, `Creative Design`, `Video and Photography`, `Content and Social Media`, `Faculty Coordinator` |
| `branch` | No | e.g. `CSE`, `CSE (AI/ML)`, `IT`, `ECE`, `EEE`, `Mechanical`, `Civil`, `Other` |
| `term` | No | Roster start year as a number for annual handover (e.g. `2026`) |
| `academic_year` | No | e.g. `2026-27` |
| `bio` | No | Short public introduction |
| `photo_file_or_drive_link` | No | Internal collection column: portrait filename or Drive link (≤ 3 MB JPEG/PNG/WebP recommended). Upload approved portraits to public Supabase Storage when adding the member. |
| `photo_consent_obtained` | Internal | `yes` or `no`. Only publish photos where consent is `yes`. |
| `skills` | No | Semicolon-separated in the sheet (enter **one per line** in `/admin/team`) |
| `linkedin_url` | No | Full `https://` LinkedIn profile URL |
| `github_url` | No | Full `https://` GitHub profile URL |
| `is_alumni` | No | `yes` or `no` (marks former leadership / alumni) |
| `position` | Yes | Numeric display order (`1`, `2`, `3`, ...) |
| `status` | Yes | `draft`, `published`, or `archived` |

## Reminder
- A public team card grants **no** admin permissions. Access is managed separately under `/admin/users` via verified Google email invitations.
- Do not copy private profile fields (`email`, `phone`, `roll_number`) into the public roster sheet.
