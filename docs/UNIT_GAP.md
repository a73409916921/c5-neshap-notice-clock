# Unit gaps

`GET /api/unit-gaps?days=30` flags upcoming starts whose site address
names a unit with no unit number: "123 Elm St Suite, Dallas, TX"
(kind `suiteNoNumber`) or "123 Elm St #" (kind `hashOnly`). Complete
forms ("Ste 400", "#4B", "Suite A") and no-unit addresses clear.
PO Box stays pobox_gap's seam, no-address stays address_gap's.
Daily-brief line + counts included. Read-only; window is a
hypothesis. Pricing/WTP hypotheses only; no customer evidence;
nobody contacted.
