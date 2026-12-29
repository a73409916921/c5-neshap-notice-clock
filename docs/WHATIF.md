# What-if filing-delay simulator
`GET /api/what-if?days=3` (0–60, default 3) — read-only simulation of
waiting N more days to file unfiled notices: before/after slack counts,
per-job band changes, and how many jobs worsen (ok→tight→critical→overdue).
No dates are changed and nothing is sent. Schedule-protection use: show a
crew/owner the cost of "file it next week" before it forces an idle crew-day.
Pricing/WTP remains hypothesis; no customer evidence yet.
