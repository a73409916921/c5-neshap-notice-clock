# Pack freshness audit

`GET /api/pack-freshness?staleDays=90` audits the rule-pack database
itself — the deep research report's moat ("maintained form/fee/
deadline database; build cost is data maintenance, forever").
Reports snapshot age (rules.js header date 2026-12-22) vs a
re-verify threshold, and per-pack completeness of citation, source
URL, agency and fee note — the fields the human-confirm step relies
on. Daily-brief line + counts included. Read-only; threshold is a
hypothesis; snapshot date is not per-pack verification. Not legal
advice. Pricing/WTP hypotheses only; no customer evidence; nobody
contacted.
