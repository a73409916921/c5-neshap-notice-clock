# Backup export / restore (2026-12-24)

`GET /api/export` downloads the full db JSON. `POST /api/import` restores it
via `src/backup.js` (`planRestore`, pure + unit-tested).

Fixed bug: import previously rebuilt the db from `entities` only, silently
discarding milestones/permits/air/closeouts/manifests/credentials (which
then re-seeded as fictional demo data on restart).

Semantics — no silent loss:
- `entities` required: `[{name, ...}]` (unchanged contract).
- A collection present in the payload replaces the current one; an explicit
  `[]` clears it. A collection absent (old entity-only backups) is preserved.
- Present-but-malformed collection → whole restore rejected (400, `errors[]`),
  nothing partially applied.
- Audit trail is never imported; current audit is preserved and the restore
  is audited with per-collection counts.
- Caps: 500 entities, 1000 per other collection. Response:
  `{ok, count, counts, restored, preserved}`.
- Body cap: `/api/import` accepts up to 5MB (a full export easily exceeds
  the 64KB cap every other endpoint keeps); larger payloads get HTTP 413.
