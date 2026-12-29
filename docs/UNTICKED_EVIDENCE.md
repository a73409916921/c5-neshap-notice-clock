# Unticked evidence

`GET /api/unticked-evidence?days=30` — upcoming/overdue starts (default
30d window, hypothesis) where a supporting record is attached but the
matching checklist item is still unticked, for any of survey / notice /
quantities / workplan / disposal (same record-mention patterns as
evidence gaps). Notice counts only when `meta.noticeDate` is also
missing, so a filed-but-unticked notice stays with the data-quality
contradiction checks.

This is the inverse of evidence gaps (tick with no record): here the
work may already be done and evidenced, but readiness keeps blocking
the start and the crew may redo it. A mention is a candidate, not
proof — verify the record covers the item, then tick it; a notice
record may be a draft, so confirm filing and record the `noticeDate`.

Rows are worst-first (soonest/overdue start, then most unticked), with
`unticked`, the matching record title per item in `evidence`,
`recordCount`, `urgency`, and a fix warning; top-level counts per item.
The daily brief carries an "Unticked evidence:" line plus
`untickedEvidence` / `untickedSurvey` / `untickedNotice` counts.

Read-only; nothing is sent and nobody is contacted. Pricing/WTP remain
hypotheses; no customer evidence yet. Guidance only, not legal advice.
