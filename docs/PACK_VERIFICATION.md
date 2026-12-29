# Pack content-verification ledger

`GET /api/pack-verification?staleDays=90` — read-only.

Provenance (`docs/PACK_PROVENANCE.md`) is 57/57 primary-gov **by host**.
Host tier is not content verification: a pack can cite the right agency
while its fee/deadline/delivery claims still rest on the 2026-12-21/22
snapshot. This ledger tracks the dated stamp (`verified YYYY-MM-DD` in
pack notes) written when the primary source was actually re-read and the
pack reconciled against it.

State at 2026-12-29: **20/57 packs dated** (FED, NH, UT, DC, LA, ND, WY,
GU, VI, OR, ME, MO, MT, NJ, NV on 2026-12-28; AK+AL+AR+AS+AZ on
2026-12-29 — AZ from air.azdeq.gov/asbestos (rev. 2025-05-20) +
legacy.azdeq.gov/environ/air/asbestos: ADEQ 12 jurisdictional counties,
no state fee, Maricopa/Pima/Pinal delegated with county fees (unverified
Pinal $100 removed), EPA Region 9 sole jurisdiction on tribal lands,
Maricopa Rule 370, AHERA inspector, 10-working-day/160/260/35cu-ft;
air page's "35 cubic meters" wording flagged against legacy/federal).
37 packs undated = snapshot header only; queue head is now CA. UT caveat stands:
fee-schedule PDF not text-extractable, verify fees before filing.

Re-verify queue: undated first (code order), then dated-but-stale
(>90d, threshold is a hypothesis), oldest first. Each hourly reconcile
should take the queue head, re-read its primary source, fix claims, and
stamp the date — that is how "57 primary-verified" eventually becomes a
claim we are allowed to make. Until then: **never claim all 57 packs
primary-verified**; say "57/57 primary-gov by host, 20/57 dated content
verification" (update the numerator as stamps land).

Pricing/WTP hypotheses only; no customer evidence yet. Not legal advice.
