# Street-number gaps

`GET /api/street-number-gaps?days=30` (daily-brief line + counts included).

`address_gap` flags a missing site address, `pobox_gap` flags a mailing
address, and the state/ZIP checks verify the tail — but nothing checked
the address pinpoints a building. "Elm Street, Dallas, TX 75201" or
"Elm St & 5th Ave" names a street or a corner, not the site; an
inspector or crew cannot find the work, and a notice naming it risks a
deficient site description.

Rules:

- Only jobs with a non-empty `meta.address` and a start within the
  window (default 30 days, hypothesis) are considered. Jobs with no
  address at all stay `address_gap`'s seam; PO Box / general-delivery
  addresses stay `pobox_gap`'s seam. Neither is double-counted.
- `noNumber`: the address does not lead with a house/street number
  (`123`, `123A`, `123-125`, `N123` all count as numbered).
- `intersection`: a corner/cross-street description (`corner of …`,
  `Elm St & 5th Ave`, `… and … St/Ave/…`) with no leading number.
- Counts: `flagged`, `noNumber`, `intersection`, `filed` (already filed
  with such an address — highest risk, the notice may already be
  deficient). Rows carry urgency (overdue/critical/soon), owner, and a
  warning naming the fix.

Read-only. Pricing/WTP hypotheses only; no customer evidence yet;
nobody contacted.
