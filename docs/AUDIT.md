# Audit trail
Every mutation is recorded (type, entity, actor, timestamp, detail):
entity created/checklist/record/meta/deleted; credential, manifest, closeout,
air-sample, permit, milestone created (credential/milestone deleted);
workspace imported/csv-imported/sample loaded/cleared/reset.
Import and reset preserve the prior audit list instead of wiping evidence.
Waitlist signups are deliberately not audited (personal data stays out).
`GET /api/audit` JSON (filter `?entityId=&type=`), `&format=csv` export.
Evidence surface for regulator visits; local single-tenant pilot, actor defaults
to "local-user" until auth exists. 112/112 tests (2026-12-24).
