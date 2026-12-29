# Project risk score
`GET /api/risk` — worst-first triage: 25/blocker + 10/warning + checklist gap/5 + notice-slack points (overdue 40, critical 30, tight 15), capped 100. Bands critical ≥60, high ≥35, medium ≥15, else low. Heuristic only; not legal advice.
