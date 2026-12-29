# Record-sequence gaps — `GET /api/record-sequence-gaps?days=30`

Upcoming/overdue starts (default 30d window, hypothesis) whose attached
evidence-record dates contradict the filed order, even when the meta dates
read in order: a survey-mentioning record dated after `meta.noticeDate`
(filed quantities cannot reflect that survey evidence — verify dates or
plan a revised notice), or a notice-mentioning record dated after
`meta.startDate` (filing evidence landed after work began — verify the
filing preceded the start). Same-day counts as in-order. Records match by
the same title/note mentions as evidence-gaps. Complements sequence-gaps
(meta-date order), evidence-gaps (record exists), and future-dated (record
after today); a late-attached copy is not proof the filing/survey itself
was late, and this is not a legal determination.

Daily-brief line + `recordSequenceGaps`/`surveyRecordAfterNotice`/
`noticeRecordAfterStart` counts included. Read-only; nobody contacted.
Pricing/WTP hypotheses only; no customer evidence yet. Not legal advice.
