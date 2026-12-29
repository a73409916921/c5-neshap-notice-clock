# NESHAP Notice Clock — 60-second demo

1. `node src/server.js`, open http://localhost:8000.
2. Landing: positioning, $29/project or $149/firm/mo, legal basis.
3. Demo list: 4 seed projects — note the blocked one and its blocker.
4. Click it: facts, blockers/warnings, checklist. Tick a checklist item; score/status update.
5. Add a record; then open the printable HTML packet and the Markdown export.
6. Search/filter by status; add a new project via the form; reset demo data.

Real: logic, API, persistence, exports. Mocked: seed data, no auth/payments/filing.

## Extended demo (revision + reminders + form packet)
7. In a filed project, update quantities +25% — revision blocker appears.
8. Scroll to Upcoming reminders: deadline countdowns for unfiled projects.
9. Open the state-form packet export for the project's jurisdiction.

Site: /site/ landing + calculator + coverage table; state pages /site/ca.html etc. See docs/LAUNCH_SITE.md.

Onboarding/import (Round 18): first-run 4 steps with skip/resume (localStorage), CSV import template/preview/commit (POST /api/import-csv), sample workspace WA/NY/CA (POST/DELETE /api/sample, clear leaves real data).

Credentials panel on home: seeded expired/expiring/ok examples; add via form.
Milestone calendar: home panel lists seeded SAMPLE milestones with due date, status, and source
(rule-pack with citation vs user-defined); overdue closeout shows first.
