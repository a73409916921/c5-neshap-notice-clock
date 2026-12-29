# Portfolio / multi-facility dashboard
`GET /api/compliance-portfolio`: every facility (milestone project/facility) with score, verdict/badge,
per-module status (milestones/credentials/inspection), overdue count, missing-evidence count,
next inspection date, top next actions; sorted worst-first. UI panel on app home.
Logic `src/compliance_portfolio.js`, tests `test/compliance_portfolio.test.js`. Guidance only, not legal advice.
