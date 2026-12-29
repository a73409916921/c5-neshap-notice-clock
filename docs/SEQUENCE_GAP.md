# Sequence gaps — `GET /api/sequence-gaps?days=30`

Upcoming/overdue starts (default 30d window, hypothesis) whose
survey → notice → start order is inverted: `meta.noticeDate` before
`meta.surveyDate` (filed quantities cannot reflect that survey — verify
dates or plan a revised notice), or `meta.surveyDate` after
`meta.startDate` (work starts before the survey). Same-day survey and
notice counts as in-order. Complements data-quality (notice-after-start),
future-dated claims, and survey-age; order check only, not a legal
determination that a notice is invalid.

Daily-brief line + `sequenceGaps`/`noticeBeforeSurvey`/`surveyAfterStart`
counts included. Read-only; nobody contacted. Pricing/WTP hypotheses
only; no customer evidence yet. Not legal advice.
