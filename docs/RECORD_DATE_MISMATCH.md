# Record-date mismatches

`GET /api/record-date-mismatches?days=30` (also a daily-brief line + counts:
`recordDateMismatches`, `recordDateSurvey`, `recordDateNotice`).

Evidence gaps check a supporting record exists; future-dated checks claims
are not dated after today; sequence gaps check meta date order. None
cross-checked the record's own date against the claimed
`surveyDate`/`noticeDate`. A survey record dated weeks before the claimed
survey date, or a notice confirmation dated after the claimed filing date,
means one date is wrong, the record belongs to another job, or a revision
went unrecorded — the packet contradicts itself on inspection.

Rules: upcoming/overdue starts in the window (default 30d, hypothesis);
a record counts when its title/note mentions survey/consultant or
notice/filing/confirmation and carries a real date; any one exact-date
match clears the claim; undated records neither clear nor flag (absence is
the evidence-gap report's job). Rows name the nearest record, its date,
and the signed delta. Read-only; date-agreement check only, not a legal
determination. Pricing/WTP hypotheses only; no customer evidence yet.
Nobody is contacted.
