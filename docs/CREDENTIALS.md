# Crew credentials module (Round 21, compliance-OS wedge)
Why: deep research (2026-12-22) said C5 per-notification TAM is too small alone; expand into
schedule protection. AHERA/OSHA credentials need annual refreshers; expired supervisor/worker
cards idle crews like missed notices.
API: GET /api/credentials (sorted, status expired/expiring≤30d/ok, blocker/warning text),
POST /api/credentials {name,type,expires,state,owner} validated, DELETE /api/credentials/:id.
Seeded SAMPLE credentials on first run (one expired, one expiring, one ok). UI panel on app home.
Logic: src/credentials.js; tests: test/credentials.test.js. Not a certification registry;
verify credentials with the issuing state/EPA-accredited provider.

Owner field (field-diary UX gap #5): optional renewal owner, shown in UI list and credential reminders (`owner: X` or `owner: unassigned`), validated max 120 chars. Seeds carry SAMPLE owners.
