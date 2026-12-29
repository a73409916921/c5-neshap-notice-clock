# City gaps

`GET /api/city-gaps?days=30` flags upcoming starts whose recorded site
address names no city: "123 Elm St, TX 75201" (kind `noCity`, street
segment then state/ZIP tail) or "123 Elm St" alone (kind `streetOnly`).
The same street name repeats across towns, so the notice does not
pinpoint the site. Full addresses ("123 Elm St, Dallas, TX 75201",
suite forms) clear. PO Box/general-delivery stays pobox_gap's seam,
no-address stays address_gap's, missing state/ZIP tail stays
state_gap/zip_gap's. Daily-brief line + counts included. Read-only;
window is a hypothesis. Pricing/WTP hypotheses only; no customer
evidence; nobody contacted.
