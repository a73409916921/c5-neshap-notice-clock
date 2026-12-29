# Crew utilization
GET /api/crew-utilization?days=28 — per named crew (meta.crew), busy days
are the union of [startDate, startDate+durationDays) clipped to the window
(overlaps never double-count), plus idle days, utilization %, and each idle
gap (largest flagged). Lowest utilization first. Duration defaults 1 day
(hypothesis); calendar days, weekends counted. Unassigned and
impossible-date jobs counted separately. Read-only; nothing sent.
No customer evidence; pricing/WTP hypotheses only.
