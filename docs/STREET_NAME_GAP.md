# Street-name gaps

`GET /api/street-name-gaps?days=30` flags upcoming starts whose recorded
site address carries a house number but names no street: "123, Dallas,
TX 75201" (kind `numberOnly`), "123 N St, Dallas, TX" (`suffixOnly`), or
"123 Ste 400, Dallas, TX" (`unitOnly`). A number and city alone cannot
be routed to, so the notice does not pinpoint the site. Full addresses
("123 Elm St, Dallas, TX 75201", ordinal "123 5th Ave", rural "123
County Road 12") clear. No house number stays street_number_gap's seam,
PO Box/general-delivery stays pobox_gap's, no-address stays
address_gap's. Daily-brief line + counts included. Read-only; window is
a hypothesis. Pricing/WTP hypotheses only; no customer evidence;
nobody contacted.
