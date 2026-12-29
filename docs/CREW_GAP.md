# Crew-assignment gaps
GET /api/crew-gaps?days=14 — starts in window (plus overdue) with no
meta.crew, worst-first, urgency overdue/critical(<=3d)/soon, noticeFiled
flag compounding. Window is a hypothesis. Read-only.
