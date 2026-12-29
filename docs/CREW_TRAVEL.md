# Crew travel / turnaround
GET /api/crew-travel?travelDays=1 — per named crew (meta.crew), consecutive
jobs in different states (meta.state) need >= travelDays clear days between
one job's end (startDate+durationDays, default 1) and the next start.
Gap 0 cross-state = "impossible", short-but-nonzero = "tight", else "ok".
Same-state back-to-back is fine; overlaps belong to /api/crew-conflicts;
idle time to /api/crew-utilization. Hops with a missing state are counted
(unknownStateHops), not guessed. travelDays default 1 is a hypothesis —
real drive/flight time is the operator's call. Read-only; nothing sent.
No customer evidence; pricing/WTP remain hypotheses.
