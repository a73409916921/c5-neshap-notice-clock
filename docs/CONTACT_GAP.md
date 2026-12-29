# Contact gaps

`GET /api/contact-gaps?days=30` flags upcoming starts without a
reachable site/operator contact (`meta.contactName`/`meta.contact`
plus phone or email), filed first, in two tiers: missing (no name)
vs unreachable (name, no phone/email). NESHAP notices name a contact
the agency/inspector can reach; without one, revision/confirmation
callbacks stall. Owner assignment is owner_gap's seam; client naming
is client_gap's. Daily-brief line + counts included. Read-only;
window is a hypothesis. Pricing/WTP hypotheses only; no customer
evidence; nobody contacted.
