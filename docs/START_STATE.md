# Start states

GET /api/start-states — upcoming starts grouped by state (jurisdiction load):
total/filed/unfiled + soonest start per state, busiest first. Missing state
is bucketed as `??` (also counted in `missingState`) so it cannot hide.
Daily brief carries a "Start states:" line plus `startStateTotal`,
`startStateUnfiled`, `startStates` fields.

Complements state gaps (per-job missing/no-pack) and filing batches
(deadline grouping). Read-only; pricing/WTP remain hypotheses; no customer
evidence yet; nobody contacted.
