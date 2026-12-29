# Record-quantity mismatches — `GET /api/record-quantity-mismatches?days=30`

Upcoming/overdue starts (default 30d window, hypothesis) whose attached
records state a quantity that disagrees with the recorded quantity:
explicit `<n> sq ft / square feet`, `<n> linear ft / lin ft`, or
`<n> cu ft / cubic feet` mentions in a record title/note are compared to
`meta.sqft` / `meta.linearFt` / `meta.cuft`. Exact match clears; a
record quantity with no meta value is flagged unrecorded; a >=20%
difference is marked revision-scale (federal quantity-change trigger,
40 CFR 61.145 — verify per jurisdiction), and filed notices get a
"plan a revised notice" warning. Complements evidence-gaps (record
exists), quantity-gaps (meta value recorded), and revisions (filed
quantity growth): this catches threshold/fee math running on numbers
the survey evidence already contradicts. A partial-area record can
legitimately differ from the project total — verify before revising;
not a legal determination.

Daily-brief line + `recordQuantityMismatches`/`recordQuantitySqft`/
`recordQuantityLinearFt`/`recordQuantityCuft`/
`recordQuantityRevisionScale` counts included. Read-only; nobody
contacted. Pricing/WTP hypotheses only; no customer evidence yet.
Not legal advice.
