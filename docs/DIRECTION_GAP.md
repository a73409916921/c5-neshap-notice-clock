# Direction gaps

`GET /api/direction-gaps?days=30` flags upcoming starts on a known
grid street name (Main, Broadway, Central, …) with a suffix but no
pre-directional: "123 Main St" could be N Main or S Main.
Confirm-me heuristic — many cities have no directional variants.
Unit forms clear; suffix is suffix_gap's seam, PO Box pobox_gap's.
Daily-brief line + counts included. Read-only; window is a
hypothesis. Pricing/WTP hypotheses only; no customer evidence;
nobody contacted.
