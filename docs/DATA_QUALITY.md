# Data-quality / integrity scan (2026-12-24)

`GET /api/data-quality` — read-only scan of every collection
(entities, milestones, permits, air, closeouts, manifests, credentials).
Nothing is changed, fixed automatically, or sent.

## Why
Deadline math is only as good as the stored records. The create-validator
checks date *shape* (`YYYY-MM-DD`), so impossible dates (`2027-02-30`),
orphan project references, duplicate ids, and notice/checklist contradictions
could sit in the store silently corrupting readiness, reminders, and exports.

## Checks
- **Errors:** missing/duplicate ids, missing name/startDate, impossible
  calendar dates (any date field), notice filed after start, negative or
  non-numeric quantities / air results, manifest returned before shipped.
- **Warnings:** unknown/missing jurisdiction (federal baseline silently
  used), zero quantities, checklist-vs-noticeDate disagreement, duplicate
  name+startDate (possible double import), module records whose `project`
  matches no project name (invisible to per-project views).
- Each issue carries `severity, collection, id, field, code, message, fix`.
- Score: `100 − 10·errors − 3·warnings` (floor 0); grades
  clean ≥90 / minor ≥70 / needs-cleanup ≥40 / unreliable <40.

## Reconciliation found by first run
The shipped seed store scored 70 (10 orphan-project warnings): seed
milestones/manifests/closeouts/air referenced SAMPLE project names matching
no entity. Seed references now point at the seed entities
(`Riverside School renovation`, `Depot warehouse demolition`,
`Clinic pipe abatement`) in `src/{milestones,manifests,closeout,air}.js` and
`data/db.json`; a regression test asserts the seeded store scans clean.
Shipped store now: score 100, 0 issues.

148/148 tests (supersedes the 85/95/112 counts in older dated README/docs
sections, which were snapshots at the time). Pricing remains a hypothesis;
no customer evidence yet. Fix hints are data hygiene, not legal advice.
