# Duration gaps
GET /api/duration-gaps?days=30 — upcoming/overdue starts with no usable
meta.durationDays (missing, zero, or non-numeric), worst-first.
Crew-conflict, crew-utilization, crew-travel and mid-job coverage all
silently assume a 1-day job when duration is unset, so a multi-week
abatement entered without duration looks like it frees the crew tomorrow
and can never lapse coverage mid-job. Filed+crewed with no duration is
flagged separately (`filedAndCrewed`). Surfaced in the daily brief.
Window is a hypothesis. Read-only; nothing sent. Not legal advice.
No customer evidence; pricing/WTP remain hypotheses.
