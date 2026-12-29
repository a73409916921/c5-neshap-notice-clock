# Suffix gaps

`GET /api/suffix-gaps?days=30` flags upcoming starts whose site
address names a street with no suffix type: "123 Elm, Dallas, TX"
could be Elm St, Elm Ave or Elm Blvd. Confirm-me heuristic — some
addresses legitimately omit the suffix. Complete and unit forms
clear; PO Box stays pobox_gap's seam, no-number stays
street_number_gap's, no-address stays address_gap's. Daily-brief
line + counts included. Read-only; window is a hypothesis.
Pricing/WTP hypotheses only; no customer evidence; nobody contacted.
