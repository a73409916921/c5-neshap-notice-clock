# Iowa electronic-only asbestos notification — 2027-02-01

Verified 2026-12-25 against primary source: Iowa DNR Environmental
Protection Commission adopted-and-filed air-quality rulemaking packet
(https://www.iowadnr.gov/media/9994/download?inline). It states all
Asbestos NESHAP renovation/demolition notifications must be submitted
electronically through DNR's online system starting **February 1, 2027**;
the January 1, 2027 date in the Notice of Intended Action was moved due
to the Commission approval schedule. Online system available since 2017.

Encoded: `src/rules.js` IA pack `electronicOnlyFrom:"2027-02-01"` +
`filingChannelNote`; `src/logic.js` readiness warns when an IA notice is
unfiled and its deadline/start falls on/after the cutoff, and every
readiness report now carries a "Filing channel" fact. Tests:
`test/iowa_efiling.test.js` (4). No other jurisdiction was given an
electronic-only date — none was verified this run; do not infer any.

Pricing/WTP remain hypotheses; no customer evidence yet. Nobody contacted.
