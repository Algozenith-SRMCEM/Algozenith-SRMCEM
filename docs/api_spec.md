# Proposed action contracts

Names are planning interfaces. Match existing implementations where possible. Validate input on the server, derive actor from session and return only authorized fields.

| Operation | Input | Result and rejection |
|---|---|---|
| saveProfile | Academic fields and optional links | Own record or field errors including missing SRMCEM roll |
| publishEvent | Event ID and reviewed revision | Chapter Lead or Technical Lead. Reject stale revision |
| register | Event, participant, answers, request key | Receipt and pass. Reject closed, ineligible, duplicate or full |
| cancelRegistration | Registration and ownership proof | Release once before cutoff and revoke pass |
| checkIn | Session, credential, request key | Recorded or already present. Reject wrong event, expired session or cancelled pass |
| importAttendance | Event, source, mapping, preview digest | Preview counts then authorized commit if unchanged |
| correctAttendance | Record, new value, reason | Atomic update and audit entry |
| issueBatch | Event, template version, eligibility snapshot, schedule | Batch ID with per-recipient results |
| downloadCertificate | Issuance ID and ownership proof or private link | PDF or unavailable if revoked |
| exportRegistrations | Event and destination | Logged spreadsheet export for leads and coordinators |
| setMaintenance | Enabled flag and public message | Super Admin only |
| deleteAccount | Fresh identity confirmation | Immediate removal and session revocation |

Use 401 for missing authentication, 403 for denied actions, 409 for conflicts, 422 for invalid fields and 429 for throttling where HTTP applies. Keep guest errors generic. Repeating a request key must never allocate another seat or issue a second certificate.
