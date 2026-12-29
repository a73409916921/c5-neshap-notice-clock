# Evidence gaps

`GET /api/evidence-gaps?days=30` — upcoming/overdue starts (default 30d
window, hypothesis) where a claim has no supporting record attached:

- `checklist.survey` ticked but no record title/note mentions
  survey / inspection report / consultant, or
- `meta.noticeDate` filed but no record mentions notice / filing / filed /
  confirmation,
- `checklist.quantities` ticked but no record mentions quantities / sq ft /
  linear / cubic,
- `checklist.workplan` ticked but no record mentions work plan / containment /
  negative air / wet method, or
- `checklist.disposal` ticked but no record mentions disposal / manifest /
  landfill / waste.

Distinct from survey gaps (survey not done), survey age (stale/missing
survey date), and confirmation gaps (filed notice unconfirmed): this checks
that the evidence itself is on the job, so the packet can prove the claim on
an inspection visit. Seed job s3 (Clinic pipe abatement) ticks survey with
`records: []` and is flagged by design.

Rows are worst-first (soonest/overdue start, then most missing, then filed),
with `missing`, `recordCount`, `urgency`, and a fix warning; top-level counts
per item (`survey`/`notice`/`quantities`/`workplan`/`disposal`, `both` =
survey+notice). The daily brief carries an "Evidence gaps:" line plus
`evidenceGaps` / `evidenceQuantitiesGaps` / `evidenceWorkplanGaps` /
`evidenceDisposalGaps` counts.

Read-only; nothing is sent and nobody is contacted. Pricing/WTP remain
hypotheses; no customer evidence yet. Guidance only, not legal advice.
