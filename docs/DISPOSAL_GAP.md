# Disposal gaps
disposalGapReport(db,today,{days=30}) — upcoming/overdue starts where
checklist.disposal ("Disposal / manifest arranged") is not done,
worst-first, urgency overdue/critical(<=7d)/soon. Most notice forms
require waste transporter + disposal site at filing, so unarranged
disposal stalls the notice; filed-but-unarranged is flagged separately
(filedButUnarranged) as an inconsistency to verify. Distinct from
manifests (signed-copy return after shipment) and the start-gate
aggregate. GET /api/disposal-gaps?days=30; daily-brief line +
disposalGaps. Read-only; window is a hypothesis; verify per-jurisdiction
requirements; not legal advice. Pricing/WTP hypotheses only; no
customer evidence yet.
