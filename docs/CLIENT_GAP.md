# Client gaps — `GET /api/client-gaps?days=30`

Read-only. Nobody is contacted; nothing is sent.

## Why
The client name lives in two fields that different code paths read:
- `meta.client` — seed data, `GET /api/export.csv`
- `meta.customer` — CSV import/onboarding, QuickBooks/Buildertrend integrations

A job with only one set exports blank in the other path; a job with
neither has no owner/operator name for the notice packet or billing.

## Report
Upcoming/overdue starts within `days` (default 30, hypothesis window),
worst-first, each flagged:
- `missing` — neither field set (sharp case: notice already filed)
- `split-field` — only one set; `blankIn` names the export that goes blank

Counts: `flagged`, `missing`, `splitField`, `filedMissing`. Daily-brief
line included (`clientGaps` field).

Fix per row: set both `meta.client` and `meta.customer` to the same
name until the fields are unified in a future migration.

Pricing/WTP are hypotheses only; no customer evidence yet.
