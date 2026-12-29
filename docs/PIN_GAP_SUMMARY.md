# Pin-gap summary

`GET /api/pin-gap-summary?days=30` — roll-up of all 21 single-pin reports
(air, bond, clearance, closeout, containment, credential, custody,
disposal-site, facility, fee, generator, inspector, insurance, lab, manifest,
pack, permit, supervisor, survey, transporter, waste-profile). Each report is
reused verbatim, so fee/pack special cases stay consistent. Starts are ranked
filed-notice first, then by missing-pin count, then soonest start; response
includes per-start `missingPins`, per-pin `byPin` totals, `flagged`, `filed`,
and `totalMissingPins`. Daily-brief line + counts included. Read-only; window
is a hypothesis. Pricing/WTP hypotheses only; no customer evidence; nobody
contacted.

`GET /api/pin-gap-summary.csv?days=30` — same ranked rows as CSV for
Excel/Sheets: one row per flagged start, `missingPins` semicolon-joined in a
single cell, formula-injection guarded. Header-only when every start is fully
pinned.

`GET /api/pin-gap-summary/by-owner?days=30` — same summary aggregated
per owner: starts, filed count, total/avg missing pins, top-5 pins, and
worst start per owner; unowned starts bucketed as `(unowned)`, never
dropped. Filed owners rank first so already-filed gaps clear first.

`GET /api/pin-gap-summary/by-state?days=30` — same summary aggregated
per state (notices go to state agencies): starts, filed count, total/avg
missing pins, distinct owners, top-5 pins, and worst start per state;
stateless starts bucketed as `(no state)`, never dropped. Filed states
rank first so already-filed gaps clear first.

`GET /api/pin-gap-summary/by-week?days=30` — same summary aggregated
per Monday-start week of `startDate`, chronological (overdue weeks
first): starts, filed count, total/avg missing pins, distinct
owners/states, top-5 pins, and worst start per week. Shows when gaps
come due, complementing by-owner (whose) and by-state (where).

`GET /api/pin-gap-summary/by-urgency?days=30` — same summary bucketed
into fixed triage bands by days-to-start (`overdue`, `due-0-7d`,
`due-8-14d`, `due-15d-plus`; empty bands omitted): starts, filed count,
total/avg missing pins, distinct owners/states, top-5 pins, earliest
start, and worst start per band. First bucket is the one to clear first.

`GET /api/pin-gap-summary/by-pin?days=30` — same summary aggregated
per pin type (all 21 pins listed, zero-gap pins kept to prove coverage):
starts missing it, filed count, share of flagged starts, distinct
owners/states, earliest start, and worst start per pin. Filed-heavy
pins rank first; a pin missing on most starts is a template/process
fix, not one-off chasing.

`GET /api/pin-gap-summary/by-pair?days=30&limit=25` — same summary
aggregated per co-missing pin pair (two pins missing together usually
share one broken intake step): starts, filed count, share of flagged
starts, distinct owners/states, earliest/worst start per pair, plus
total `pairCount`. Filed-heavy pairs rank first; `limit` defaults to
25, max 210.

`GET /api/pin-gap-summary/by-depth?days=30` — same summary histogrammed
by exact missing-pin count per start, deepest first: starts, filed
count, share of flagged starts, distinct owners/states, earliest start,
top-5 pins and an example start per depth, plus `quickWins` (starts
missing exactly 1 pin) and `deepGaps` (missing 15+ pins, hypothesis
threshold). Separates one-pin quick fixes from starts that never went
through intake.

`GET /api/pin-gap-summary/concentration?days=30` — Pareto view of the
same summary: flagged starts ranked deepest-first (filed, then soonest,
as tiebreaks) with cumulative pins/share after each start, plus
`startsToHalf`, `startsTo80Pct`, and top-1/top-5 shares. Shows whether
a few broken intakes hold most missing pins or gaps are spread evenly.

`GET /api/pin-gap-summary/fix-queue?days=30&limit=50` — the same
summary flattened into individual fix tasks (record pin X for start
Y), ranked filed-first, then soonest start, then most-systemic pin
(missing on the most starts), flagging `clearsStart` tasks whose
single fix completes a start. `taskCount` reports the full queue;
`limit` defaults to 50, max 1000.

`GET /api/pin-gap-summary/by-owner-state?days=30` — owner × state
matrix of the same summary: one cell per (owner, state) pair with
starts, filed count, total/avg missing pins, share of all missing
pins, top-5 pins, earliest start and worst start, plus `cellCount`,
`ownerCount`, and `stateCount`. By-owner and by-state each hide the
other axis; the matrix shows whose desk each jurisdiction's gaps land
on. Unowned/stateless starts bucketed as `(unowned)` / `(no state)`,
never dropped; state normalized upper-case. Filed cells rank first.

`GET /api/pin-gap-summary/by-state-week?days=30` — state × week
matrix of the same summary: one cell per (state, Monday-start week)
pair with starts, filed count, total/avg missing pins, share of all
missing pins, distinct owners, top-5 pins, earliest start and worst
start, plus `cellCount`, `stateCount`, and `weekCount`. By-state and
by-week each hide the other axis; the matrix shows which jurisdiction
queue comes due in which week. Stateless starts bucketed as
`(no state)`, never dropped; state normalized upper-case. Filed cells
rank first, then earliest week.

`GET /api/pin-gap-summary/by-owner-week?days=30` — owner × week
matrix of the same summary: one cell per (owner, Monday-start week)
pair with starts, filed count, total/avg missing pins, share of all
missing pins, distinct states, top-5 pins, earliest start and worst
start, plus `cellCount`, `ownerCount`, and `weekCount`. By-owner and
by-week each hide the other axis; the matrix shows which owner's gaps
come due in which week. Unowned starts bucketed as `(unowned)`, never
dropped. Filed cells rank first, then earliest week.

`GET /api/pin-gap-summary/by-owner-urgency?days=30` — owner × urgency
matrix of the same summary: one cell per (owner, urgency band) pair
(overdue / due-0-7d / due-8-14d / due-15d-plus, same bands as
by-urgency) with starts, filed count, total/avg missing pins, share of
all missing pins, distinct states, top-5 pins, earliest start and
worst start, plus `cellCount`, `ownerCount`, and `bucketCount`.
By-owner and by-urgency each hide the other axis; the matrix shows
whose gaps are already overdue vs merely due soon. Unowned starts
bucketed as `(unowned)`, never dropped. Filed cells rank first, then
overdue-first band order.

`GET /api/pin-gap-summary/by-state-urgency?days=30` — state × urgency
matrix of the same summary: one cell per (state, urgency band) pair
(overdue / due-0-7d / due-8-14d / due-15d-plus, same bands as
by-urgency) with starts, filed count, total/avg missing pins, share of
all missing pins, distinct owners, top-5 pins, earliest start and
worst start, plus `cellCount`, `stateCount`, and `bucketCount`.
By-state and by-urgency each hide the other axis; the matrix shows
which jurisdiction's gaps are already overdue vs merely due soon.
Stateless starts bucketed as `(no state)`, never dropped; state
normalized upper-case. Filed cells rank first, then overdue-first
band order.
