# Daily brief
`GET /api/daily-brief?crews=2` — one internal schedule-protection page:
act-today (level 3) and act-within-24h (level 2) escalations, slack
counts, overloaded days in next 14, plus a plain-text brief.
Nothing is sent; no email/webhook delivery.

Brief also carries ledger fix plan: `protectionFixPlanSteps` +
`protectionProjectedHealthScore` fields and a "Fix plan: N filing(s)
→ projected health X/100" text clause, omitted when no plan
(hypothesis weights; projected can drop when an exposed filing
lands late and hits the protection rate).
