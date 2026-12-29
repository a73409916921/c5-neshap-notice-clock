# Unified timeline (2026-12-24)

`GET /api/timeline?days=14` (clamped 1–90) — every dated open item across
modules in one read-only view: unfiled notice deadlines, project starts,
open milestones, credential expiries (with owner), permit expiries, and
unreturned-manifest due dates. Returns an overdue bucket (before today),
one row per day in the window, counts by kind, the busiest day, and a
one-line verdict. Done milestones and returned manifests are excluded;
invalid dates are skipped, never guessed.

Why: capacity counts only starts+milestones and reminders are a flat due-soon
list (calendar.ics now exports the same dated items, minus project starts) — none answer
"what lands on each of the next 14 days, across everything?".

Nothing is sent or synced. Verify deadlines with the delegated
authority; not legal advice. Pricing/WTP remain hypotheses; no customer
evidence yet.
