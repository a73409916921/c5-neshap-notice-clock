# Placeholder gaps

`GET /api/placeholder-gaps?days=30` flags upcoming starts whose recorded
site address looks like a template placeholder rather than a real site:
a TBD/TBA/unknown/N/A-style token anywhere in the address (kind
`placeholderToken`), or a template-example pattern like "123 Main St,
Anytown, TX 75201" (kind `exampleLike`). A placeholder has perfect
address shape, so it passes the present/physical/numbered/city/state/ZIP
seams while pointing at no real site — a notice filed against it
protects nothing. Example-like is a confirm-me heuristic (123 Main St
is a real address in some towns), so its warning asks to confirm or
replace. Real addresses clear, including a real Main St with a
non-template number. No-address stays address_gap's seam. Daily-brief
line + counts included. Read-only; window is a hypothesis.
Pricing/WTP hypotheses only; no customer evidence; nobody contacted.
