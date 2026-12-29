# Compliance Status Report & Export
Aggregates milestones, credentials, inspection readiness into per-facility report:
overall score, verdict, per-module status, overdue items, missing evidence, next actions.
API: `GET /api/compliance-report?facilityId=` (JSON) and `&format=csv` (CSV download).
facilityId matches milestone project/facility/state; omit for all.
Logic `src/compliance_report.js`, tests `test/compliance_report.test.js`.
Operational guidance only, not legal advice.
