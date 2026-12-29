# Pack content-verification ledger

`GET /api/pack-verification?staleDays=90` — read-only.

Provenance (`docs/PACK_PROVENANCE.md`) is 57/57 primary-gov **by host**.
Host tier is not content verification: a pack can cite the right agency
while its fee/deadline/delivery claims still rest on the 2026-12-21/22
snapshot. This ledger tracks the dated stamp (`verified YYYY-MM-DD` in
pack notes) written when the primary source was actually re-read and the
pack reconciled against it.

State at 2026-12-29: **24/57 packs dated** (FED, NH, UT, DC, LA, ND, WY,
GU, VI, OR, ME, MO, MT, NJ, NV on 2026-12-28; AK+AL+AR+AS+AZ+CA+CO+CT+DE on
2026-12-29 — AZ from air.azdeq.gov/asbestos (rev. 2025-05-20) +
legacy.azdeq.gov/environ/air/asbestos: ADEQ 12 jurisdictional counties,
no state fee, Maricopa/Pima/Pinal delegated with county fees (unverified
Pinal $100 removed), EPA Region 9 sole jurisdiction on tribal lands,
Maricopa Rule 370, AHERA inspector, 10-working-day/160/260/35cu-ft;
air page's "35 cubic meters" wording flagged against legacy/federal; CA from aqmd.gov Rule 1403 FAQ (2020-10-27) + Rule 301(o) fee notice rev. 2025-06-30: SCAQMD-only pack, exact FY2025-26 fees $81.61-$2,212.92, revision $30.22, special handling $81.61, >100 sq ft intact >1%, owner-occupant (j)(9) exemption, CAC survey, Web App filing, no-receipt-without-payment; exactly-100 and linear-ft verify flags; CO from cdphe.colorado.gov/apcd-asbestos-support: Reg 8 Part B permit-not-notice, SF triggers 50lin/32sq, commercial 260/160, 55-gal drum volume trigger (not modeled), GAC + certified inspector, post-1988 exception, demo notice even if no asbestos, demo fee fixed to $50+$5/1,000sqft rounded up; fee table not in crawled primary text — amounts corroborated via CDPHE fee list secondary reads, verify before filing; CT from portal.ct.gov DPH notification-fees page + RCSA 19a-332a-3 + form instructions: >10 lin/>25 sq strict thresholds, any-facility demolition incl. no asbestos, >3 ft licensed contractor, 10 days postmarked/hand-delivered Hartford (calendar modeled vs federal 10 working days, verify), fees $100 <160 SF / $100+1% cost cap $5,000 >=160 (fee fn now applies 1% when cost given, was flat $100), demo $50 one fee multi-facility same owner, AWP $200/reinspection $100 noted, blanket 1yr+quarterly, emergency 1 working day, revision before end date +1% additional).
33 packs undated = snapshot header only; queue head is now FL. DE from dnrec.delaware.gov/air/asbestos/renovation-demolition: electronic Digital DNREC only, 10 working days renovation + demolition even if no asbestos, renovation exempt <260 lin/<160 sq/<35 cu ft regulated, licensed inspection/abatement, fire-training burn approval + certified report + 10 working days, citations 16 Del. C. ch. 78 / 7 DE Admin. Code 1106, 1113, 1121 / 19 DE Admin. Code 4103; no fee or revision rule stated on page — verify before filing. UT caveat stands:
fee-schedule PDF not text-extractable, verify fees before filing.

Re-verify queue: undated first (code order), then dated-but-stale
(>90d, threshold is a hypothesis), oldest first. Each hourly reconcile
should take the queue head, re-read its primary source, fix claims, and
stamp the date — that is how "57 primary-verified" eventually becomes a
claim we are allowed to make. Until then: **never claim all 57 packs
primary-verified**; say "57/57 primary-gov by host, 24/57 dated content
verification" (update the numerator as stamps land).

Pricing/WTP hypotheses only; no customer evidence yet. Not legal advice.
