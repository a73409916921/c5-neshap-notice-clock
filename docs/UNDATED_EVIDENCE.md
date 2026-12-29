# Undated evidence

`GET /api/undated-evidence?days=30` — read-only. Nobody is contacted.

Evidence gaps flag a claimed checklist item with **no** supporting record;
the record-date checks flag a **dated** record that disagrees with the
claimed dates or filed order. A supporting record with no real date slips
both: it clears the evidence gap while proving nothing about *when* the
survey, notice, quantities, work plan, or disposal happened.

This report flags upcoming/overdue starts (30-day window, hypothesis) where
a claimed item — survey / quantities / workplan / disposal ticked, or a
noticeDate filed — has mentioning records but **every one is undated**
(missing or invalid date). Any one dated mentioning record clears the item.
No record at all stays evidence-gaps' job, not this report's.

Daily-brief line + `undatedEvidence` / per-item counts included.
Pricing/WTP hypotheses only; no customer evidence yet. Not legal advice.
