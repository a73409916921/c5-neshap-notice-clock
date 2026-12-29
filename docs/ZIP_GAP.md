# ZIP gaps

`GET /api/zip-gaps?days=30` (daily-brief line + counts included).

`address_gap` flags a missing site address and `state_mismatch` checks
the trailing state code, but nothing checked the address carries a
usable ZIP. Notice forms ask for the full site address including ZIP;
an address ending "…, Denver, CO" (no ZIP) or "…, WA 9810" (truncated)
risks a deficient filing or a crew dispatched to the wrong end of a city.

Rules:

- Only jobs with a non-empty `meta.address` and a start within the
  window (default 30 days, hypothesis) are considered. Jobs with no
  address at all stay `address_gap`'s seam and are not double-counted.
- Valid: address ends in 5 digits or ZIP+4 (`75201`, `75201-1234`,
  optional trailing period).
- Malformed: trailing token looks like an attempted ZIP but is 4 or
  6+ digits, or a broken ZIP+4 (`25301-12`).
- Missing: no trailing ZIP-like token. A trailing 1–3 digit token
  (unit/route number) counts as missing, not malformed.
- Counts: `flagged`, `missing`, `malformed`, `filed` (already filed
  with a bad ZIP — worst case, fix/amend first).

Read-only; nobody is contacted. Pricing/WTP are hypotheses; no customer
evidence yet. Not legal advice.

Run: `node --test test/zip_gap.test.js` (full suite: `node --test`).

Overlap note: `zip_mismatch` (same-day sibling) flags a malformed ZIP
only when the address tail is `, XX <token>`, and a valid ZIP in the
wrong USPS region. This report adds the missing-ZIP case and malformed
ZIPs without a state-code tail; a malformed ZIP with a state tail is
counted by both — fix it once and both clear.
