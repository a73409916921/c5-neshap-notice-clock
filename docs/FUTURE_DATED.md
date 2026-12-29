# Future-dated claims — `GET /api/future-dated?days=30`

Upcoming/overdue starts (default 30d window, hypothesis) carrying a claim
dated after today: `meta.noticeDate`, `meta.surveyDate`, or an evidence
record's `date`. A future noticeDate reads as "filed" in the ledger,
readiness, and exports before any filing happened — false protection.
A scheduled filing/survey belongs in a plan field, not in a field that
asserts completion. Correct the date or treat the claim as not-yet-done.

Daily-brief line + `futureDated`/`futureNotice`/`futureSurvey` counts
included. Read-only; nobody contacted. Pricing/WTP hypotheses only;
no customer evidence yet. Not legal advice.
