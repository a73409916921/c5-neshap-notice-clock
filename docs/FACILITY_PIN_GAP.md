# Facility-pin gaps

`GET /api/facility-pin-gaps?days=30` — upcoming starts with no `meta.facilityId`
on record, filed notices first. Compliance reports already filter by facility
ID; this audits that each start records one, so the notice, survey, and
manifest can be tied back to the facility record. Read-only; the 30-day window
is a hypothesis. Pricing/WTP hypotheses only; no customer evidence yet.
