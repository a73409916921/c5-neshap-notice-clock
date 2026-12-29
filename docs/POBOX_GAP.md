# PO-Box site addresses

`GET /api/pobox-gaps?days=30` (daily-brief line + counts included).

`address_gap` flags a missing site address and the state/ZIP checks
verify its tail, but nothing checked the address is a physical location
at all. A notice names where the work happens; "P.O. Box 412, Denver,
CO 80201" is a mailing address — an inspector or crew sent there finds
a mailbox, and a filing naming it as the site risks a deficient notice.

Rules:

- Only jobs with a non-empty `meta.address` and a start within the
  window (default 30 days, hypothesis) are considered. Jobs with no
  address at all stay `address_gap`'s seam and are not double-counted.
- `poBox`: `P.O. Box` / `PO Box` / `Post Office Box` / `PMB` followed
  by a number, anywhere in the address — even alongside a street line,
  since the recorded site address should lead with the physical site.
- `generalDelivery`: `General Delivery` / `Gen Del`.
- Counts: `flagged`, `poBox`, `generalDelivery`, `filed` (already filed
  with a mailing address as the site — worst case, fix/amend first).

Read-only; nobody is contacted. Pricing/WTP are hypotheses; no customer
evidence yet. Not legal advice.

Run: `node --test test/pobox_gap.test.js` (full suite: `node --test`).
