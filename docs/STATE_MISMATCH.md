# State mismatches

`GET /api/state-mismatches?days=30` (daily-brief line + counts included).

`state_gap` flags a missing state or one with no dedicated rule pack.
Nothing checked the recorded state *agrees* with the job's own paper.
Two seams: (1) `meta.address` ends in a different state code than
`meta.state` ("…, TX 78701" on a WA job) — the notice clock, fee, and
agency are computed for the wrong jurisdiction, or the address belongs
to another job; (2) a regulatory evidence record names a different
state in full ("Texas notice confirmation" on a WA job) — wrong-state
filing paper in the packet, or the recorded state is wrong.

Rules:

- Address: trailing `, XX` optionally followed by a ZIP; `XX` must be a
  real state/DC code.
- Records: full state names only (two-letter codes in titles are too
  ambiguous), only in records carrying a regulatory keyword
  (notice/survey/permit/filing/confirmation/agency/department/
  abatement/demolition/manifest/license/notification). "West Virginia"
  does not also count as "Virginia".
- Only starts within the window (default 30 days, hypothesis) are rows.
- Counts: `flagged`, `address`, `record`.

A state name can be a place or person name; verify before correcting.
Read-only; nobody is contacted. Pricing/WTP are hypotheses; no customer
evidence yet. Not legal advice.

Run: `node --test test/state_mismatch.test.js` (full suite: `node --test`).
