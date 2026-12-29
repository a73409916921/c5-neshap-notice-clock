# Filing-fee forecast

`GET /api/fee-forecast` — estimated filing fees for every unfiled, dated
project, grouped by notice-deadline month and jurisdiction, with overdue
deadlines flagged. Filed and undated projects are excluded. Jurisdictions
whose pack fee is unknown are counted separately and excluded from totals.

Why: deep research found fee calculation genuinely hard (size × quantity ×
district schedule, annual changes) and a wrong/late filing idles a crew.
Planning fee cash ahead is schedule protection, not fine avoidance.

Estimates only: pack fee functions are a dated snapshot — verify current
schedules with the issuing agency before paying.
