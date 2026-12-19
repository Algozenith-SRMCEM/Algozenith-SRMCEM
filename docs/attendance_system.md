# Attendance operations

Create a window per session. The organizer can scan a participant pass, a registered participant can scan the session QR, or an assigned organizer can mark attendance manually. Volunteers can only scan. Session QR codes stay fixed while open. No location collection. A shared screenshot can still be reused during the window. Prefer organizer scanning when presence matters.

Resolve the event, active registration and session on the server. Require verified ownership or a private guest credential for self check-in. Validate the window and write once per registration and session. Provide distinct success, duplicate and invalid states. Offline passes are display-only.

For XLSX or Sheets, map columns and preview matches, missing identities, conflicts and duplicates. Reject cross-event rows. Confirm the snapshot before applying valid records. A repeated import produces no extra attendance. Corrections require a reason, actor, previous value and timestamp.

Compute attendance from distinct attended sessions divided by finalized applicable sessions. Exclude cancelled sessions. With no finalized sessions show pending. Compare exact fractions before rounding for display.
