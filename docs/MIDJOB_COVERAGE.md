# Mid-job coverage gaps

`GET /api/midjob-coverage` — credential/permit coverage over the full job
span, not just at start. `coverage.js` and `permit_coverage.js` check
validity on the start date (plus a 30-day "thin" heuristic), so a 60-day
job whose only in-state credential expires on day 45 reads as covered and
then lapses with the crew already mobilized.

- Span: `startDate .. startDate+durationDays-1` (`durationDays` defaults
  to 1 when unset, flagged `durationAssumed:true`).
- Active and upcoming jobs only; finished jobs and impossible dates skipped.
- Statuses: `covered-full-span`, `credential-gap`, `permit-gap`, `both-gap`
  (valid at start, expires before end — includes `gapStart` and
  `uncoveredDays` for the tail), and `uncovered-at-start` (nothing valid
  at start; see the coverage reports — never reported as ok).
- A second credential/permit reaching the end date closes the gap.
  Expiring exactly on the end date counts as covered.
- Permit matching reuses the permit-coverage heuristic (explicit `state`,
  else state code as a word in name/agency).
- Daily brief carries the gap count. Read-only, nothing sent; demo model,
  not legal advice. Pricing/WTP remain hypotheses; no customer evidence.
