# Integration runbook

| Service | Procedure | Recovery |
|---|---|---|
| Google OAuth | Configure approved redirects and match verified identities to invitations | Retry with correct account, never grant by display name |
| Sheets | Read an authorized worksheet range, map headers and preview. Export registrations to a selected restricted destination | Reauthorize missing access. Never overwrite unrelated cells |
| Forms | Link external registration and import its response sheet through the same validation process | Surface duplicates, closed events and over-capacity rows for review |
| Excel | Accept XLSX, map name, email, institution, roll, year and attendance | Show row errors and allow corrected reimport |
| Apps Script | Club Gmail polls an authenticated queue, checks remaining quota, sends PDF and secure link | Pause at quota, resume pending work, review uncertain sends |
| Drive and YouTube | Publish selected highlights and approved album or recording links | Check permissions as a visitor |
| WhatsApp | Reveal year-wise invites after login | Replace expired links centrally |
| Calendar and Maps | Include event times and venue links | Check local time and online-only events |

Supabase remains authoritative. Sheets exchange is explicit, never continuous. Keep scripts narrowly authorized. Use controlled recipients for every rehearsal. A 300-person batch may span several days. Check [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas) and [Sheets limits](https://developers.google.com/workspace/sheets/api/limits) before launch.
