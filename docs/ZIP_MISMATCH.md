# ZIP mismatches

`GET /api/zip-mismatches?days=30` (daily-brief line + counts included).

`state_mismatch` checks the trailing state *code* agrees with
`meta.state`, but nothing checked the ZIP. "Seattle, WA 78701" passes
the state check while the ZIP is Texas — a copy-pasted address tail, so
the filed notice may name the wrong site even though the state looks
right.

Rules:

- Address tail must be `, XX <digit-led token>` with a real state/DC
  code. No ZIP at all is not flagged here (address-gap territory).
- Region: USPS assigns ZIPs by first-digit region and every state sits
  in exactly one region — sole exception TX, whose El Paso 885xx sits
  in region 8 alongside its 75–79 region-7 block, so TX allows 7 or 8.
  A first digit outside the recorded state's region is flagged. This
  catches gross copy-paste, not a neighbouring-state ZIP in the same
  region (no sectional-center table to get wrong).
- Missing/malformed ZIPs are `zip_gap`'s seam, not this one: a
  malformed token is skipped here so one bad ZIP is flagged once.
- Only starts within the window (default 30 days, hypothesis) are rows.
- Counts: `flagged`, `region` (same number; kept for brief symmetry).

Read-only; nobody is contacted. Pricing/WTP are hypotheses; no customer
evidence yet. Not legal advice.

Run: `node --test test/zip_mismatch.test.js` (full suite: `node --test`).
