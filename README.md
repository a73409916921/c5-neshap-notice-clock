# NESHAP Notice Clock (C5)

> **ARCHIVED / DEAD (2026-12-29):** Alex killed C5. No further building or outreach. Snapshot preserved as-is; pricing was hypothesis, zero customers.

Never idle a crew over a 10-working-day asbestos notice.

**Who:** Asbestos abatement & demolition firms (5–100 staff). **Pricing hypothesis:** $29/project or $149/firm/mo (untested).

**Current state (2026-12-28):** 57 jurisdiction rule packs (run
`node --test` for the current test count — not hard-coded here, it drifts
every increment), API index at docs/API_INDEX.md (158 GET routes). Fieldproxy
already markets a guided dispatch-blocking notice clock ($849–$4,999+/mo +
setup, primary-verified 2026-12-27) — never claim C5 is the only computed
clock; wedge is 57-pack depth, amendment math, self-serve, price
(docs/COMPETITORS.md §6). Pricing/WTP hypotheses only; zero customer
evidence; pilot pack prepared, not sent.

## Run
```bash
cd ~/workspace/choices/C5
node src/server.js   # http://localhost:8000
node --test
```
No dependencies. `PORT` and `DATA_FILE` env vars override port and JSON store.

## Architecture
- `src/logic.js` — readiness rules, filtering, validation, packet export (HTML/Markdown/text, escaped)
- `src/seed.js` — fictional seed projects with dates relative to today
- `src/server.js` — dependency-free Node HTTP server, REST API, JSON persistence in `data/db.json`
- `src/app.js` + `index.html` — landing page and working app (search/filter, checklist, records, export)

## API
`GET /api/health` · `GET/POST /api/entities` · `GET/DELETE /api/entities/:id` ·
`GET /api/entities/:id/readiness` · `PATCH /api/entities/:id/checklist` ·
`POST /api/entities/:id/records` · `GET /api/entities/:id/packet?format=html|md|txt` · `POST /api/reset`

## Legal basis (verified in ../CHOICES.md)
40 CFR 61.145: written notice at least 10 working days before stripping/removal or site prep; thresholds 260 linear ft / 160 sq ft / 35 cu ft; update notice when quantity changes ≥20%. Emergency/ordered-demolition exceptions are narrow — verify with the delegated authority. Not legal advice.

## Real vs mocked
Real: readiness/deadline logic, persistence, REST API, packet exports, tests.
Mocked/absent: fictional seed data; no accounts/auth, payments, document uploads,
regulator filing/submission, or notifications. Checklist state is self-reported.
Not legal advice.

## Next validation steps
See ../CHOICES.md Part 3 (interview questions + 2-week proof) and ../FINALISTS.md.

## Jurisdiction rule packs (Round 7)
`src/rules.js` — TX (25 TAC §296.251), WA PSCAA (Reg III §4.03), CO (Reg 8
Part B), MA (310 CMR 7.15(6), ANF-001), FL (62-257.301), plus federal baseline
(40 CFR 61.145). Each pack: agency, citation, source link, thresholds,
notice period (MA excludes holidays), fee estimate. Applied in readiness
logic and packet export; covered by `test/rules.test.js`. Snapshot
2026-12-21 — verify before filing.

## Revision alerts, reminders, state-form packets (Round 10)
- Quantity updates via UI or `PATCH /api/entities/:id/meta`: original
  quantities are snapshotted once a notice is filed; a ≥20% increase raises
  a "revised notification required" blocker.
- `GET /api/reminders`: notice-deadline reminders (3d/1d/deadline day) for
  unfiled projects, shown in the app. Scheduler example (daily 8am check):
  `0 8 * * * curl -s localhost:8000/api/reminders` — wire to email/Slack
  only with customer consent; nothing is sent by the app itself.
- `GET /api/entities/:id/packet?format=form`: state-form packet (TX DSHS,
  WA PSCAA, CO CDPHE, MA ANF-001, FL DEP 62-257.900(1)) with field checklist.


## Rule packs & change watch
57 jurisdiction packs (all 50 states + DC/territories + federal) in `src/rules.js` (agency, citation, thresholds, timing, fees, revision rules). `node scripts/watch-rules.mjs` snapshots each source URL to `data/rule-snapshots.json` and reports diffs. Competitors: `docs/COMPETITORS.md`.

## Marketing site (Round 13)
`node scripts/build-site.mjs && node src/server.js` → http://localhost:8000/site/ (calculator, 57-pack coverage table, per-jurisdiction pages for all 57 packs, vs-specialty/vs-generic-suites/vs-spreadsheet pages, local waitlist POST /api/waitlist + GET /api/waitlist.csv). See docs/LAUNCH_SITE.md.

Hardening audit Round 16: docs/SECURITY.md (allowlist/headers/a11y/perf, 62 tests, smoke script).

Onboarding + CSV import + sample workspace: see docs/DEMO.md (Round 18).

Credentials module (Round 21): docs/CREDENTIALS.md — crew expiry tracking, /api/credentials.

## Milestone calendar (compliance-OS module 2)
`src/milestones.js` + `GET/POST /api/milestones`, `DELETE /api/milestones/:id`, UI panel.
Per-project permit/inspection/disposal/closeout milestones; custom working/calendar-day offsets.
Start-notice dates derive from verified rule packs with citation; otherwise user-defined. See docs/PERMITS.md.

## CSV import error detail (2026-12-24)
`previewImport` reports every error per row as
`line N, column "x" (col k): reason, got "value"`; missing required
header columns, non-numeric/negative sqft+linearFt, impossible dates
(e.g. 2027-02-30), and unknown kind are rejected with the column named.
95/95 tests. Pricing remains a hypothesis; no customer evidence yet.

## Audit coverage (2026-12-24)
Audit trail now records every mutation (entity lifecycle, all module creates,
credential/milestone deletes, import/sample/reset) and survives import/reset;
waitlist excluded for privacy. See docs/AUDIT.md. 112/112 tests.
Pricing remains a hypothesis; no customer evidence yet.

## Calendar export (2026-12-24)
`GET /api/calendar.ics` downloads an RFC 5545 iCalendar file: unfiled notice
deadlines, open milestones, credential/permit expiries, and unreturned-manifest
due dates as all-day events with 3-day and 1-day alarms (impossible dates
skipped, returned manifests/done milestones excluded),
importable into Google/Outlook/Apple Calendar. Export only — the app sends
and syncs nothing. Pricing remains a hypothesis; no customer evidence yet.

- Crew capacity forecast: `GET /api/capacity?crews=2&days=14` flags overloaded days (starts + open milestones vs crews). Demo model.
- Notice slack: `GET /api/slack` worst-first unfiled deadlines.
- Spreadsheet export: `GET /api/export.csv` every project + notice deadline/status, worst-first, formula-injection guarded (JSON `/api/export` remains the restore backup).
- Daily brief: `GET /api/daily-brief` act-today/24h + capacity, internal only. See docs/DAILY_BRIEF.md.
- Webhook preview: `GET /api/webhook-preview?minLevel=2` payload preview only, nothing sent. See docs/WEBHOOK_PREVIEW.md.
- Escalation ladder: `GET /api/escalations` owner/action by risk+slack. See docs/ESCALATION.md.
- Project risk score: `GET /api/risk` worst-first triage (blockers/warnings/slack/checklist). Heuristic; see docs/RISK.md.
- Data quality: `GET /api/data-quality` read-only integrity scan (impossible
  dates, orphan project refs, duplicate ids/jobs, notice/checklist
  contradictions) with per-issue fix hints. See docs/DATA_QUALITY.md.
  148/148 tests (2026-12-24; supersedes older dated counts above).
- Backup restore: `POST /api/import` now round-trips every collection in
  `GET /api/export` (absent collections preserved, malformed payloads
  rejected whole; audit never imported). See docs/BACKUP.md.

- Revision watchlist: `GET /api/revisions` filed notices whose quantity growth/date change triggers or nearly triggers a revised notification, required-first with packet links. See docs/REVISIONS.md.
- Practical filing window: `GET /api/filing-window` unfiled notices whose computed deadline lands on a weekend/federal holiday, with the prior business day as practical file-by date and tightened slack (legal deadline unchanged; guidance only).
- Unified timeline: `GET /api/timeline?days=14` overdue bucket + per-day merge of notice deadlines, starts, milestones, credential/permit expiries, manifest returns. See docs/TIMELINE.md.

## Permit coverage at start (2026-12-24)
`GET /api/permit-coverage`: upcoming projects vs permits matching their state (explicit permit `state`, else state code as a word in name/agency) — `expired-before-start` / `thin` (≤30d after start) / `no-matching-permit` (verify; heuristic) / `covered`. Read-only. 197/197 tests.

- `GET /api/gate-actions` — start-gate verdicts as owner checklist (Fix/Watch per project).

- `GET /api/idle-exposure` — NO-GO projects dollarized (crew × day rate × idle days, hypothesis rates).
- `GET /api/protection-ledger` — schedule-protection proof pack: protected vs filed-late/exposed starts, slip days, hypothesis exposure. CSV at `/api/protection-ledger.csv`. See docs/PROTECTION_LEDGER.md.
- `GET /api/deadline-crunch?days=14&capacityPerDay=3` — admin capacity vs all actionable deadlines (notice/credential/permit/manifest/milestone; starts excluded, overdue backlog on today). Capacity is a hypothesis.

- `GET /api/renewal-start?leadDays=30&windowDays=14` — latest safe day to START each credential/permit renewal (expiry minus processing lead time); flags `start-overdue` before expiry hits. Lead time is a hypothesis.
- `GET /api/earliest-start` — earliest lawful start per job; a missed notice deadline slips the start day-for-day (filed/on-time jobs unaffected). Guidance only, not legal advice. See docs/EARLIEST_START.md.
- `GET /api/filing-batch` — unfiled notices grouped by jurisdiction, most urgent batch first. See docs/FILING_BATCH.md.
- `GET /api/notice-aging` — unfiled notices bucketed by days past deadline, stale first. See docs/NOTICE_AGING.md.
- `GET /api/crew-conflicts` — crew double-bookings across overlapping job windows. See docs/CREW_CONFLICT.md.
- `GET /api/crew-utilization?days=28` — per-crew busy/idle days and largest idle gap in window. See docs/CREW_UTILIZATION.md.
- `GET /api/crew-travel?travelDays=1` — cross-state crew hops short on travel time. See docs/CREW_TRAVEL.md.
- `GET /api/confirmation-gaps` — filed notices with no confirmation recorded. See docs/CONFIRMATION_GAP.md.
- `GET /api/survey-age?maxAgeDays=365` — missing/stale asbestos surveys on upcoming jobs. See docs/SURVEY_AGE.md.
- `GET /api/week-ahead?days=7` — starts in window, unfiled-notice risk first. See docs/WEEK_AHEAD.md.
- `GET /api/notice-revisions` — filed notices whose start moved. See docs/NOTICE_REVISION.md.
- `GET /api/midjob-coverage` — credential/permit valid at start but expiring before job end (start+durationDays). See docs/MIDJOB_COVERAGE.md.
- `GET /api/disposal-gaps?days=30` — starts with no disposal/manifest arranged, worst-first; filed-but-unarranged flagged. See docs/DISPOSAL_GAP.md.
- `GET /api/crew-gaps?days=14` — upcoming starts with no crew assigned, worst-first. See docs/CREW_GAP.md.
- `GET /api/gate-snapshot` — start-gate counts for weekly trend tracking.

- `GET /api/mobilization` / `.txt` — printable go/no-go sign-off sheet per project.
- `GET /api/notice-drift?maxLeadDays=60&zombieGraceDays=14` — filed notices drifted from the job: long-lead filings (>window before a future start) and zombie notices (start long past, no closeout). Daily-brief line included. See docs/NOTICE_DRIFT.md.
- `GET /api/workplan-gaps?days=30` — starts with no work-practice plan ready, worst-first; filed+crewed-but-planless flagged. Daily-brief line included. See docs/WORKPLAN_GAP.md.
- `GET /api/duration-gaps?days=30` — starts with no duration recorded (schedule reports assume 1 day), worst-first; filed+crewed flagged. Daily-brief line included. See docs/DURATION_GAP.md. 284/284 tests (2026-12-25). Pricing hypothesis only; no customer evidence yet.
- `GET /api/site-collisions?days=30` — upcoming starts at same normalized address within window; double-filed clusters flagged. Daily-brief line included. See docs/SITE_COLLISION.md.
- `GET /api/start-leads` — upcoming starts by days-until-start band (0-7/8-14/15-30/31-60/61d+), filed/unfiled split; unfiled within 14d flagged first. See docs/START_LEAD.md. 324/324 tests (2026-12-25). Pricing/WTP hypotheses only; no customer evidence yet.
- Full route list: docs/API_INDEX.md (generated by `node src/api_index.js`; flags GET + mutating POST/PATCH/DELETE routes not yet documented above, lists parameterized :id routes — docs-drift guard, test/api_index.test.js). Pricing/WTP hypotheses only; no customer evidence yet.

- Cubic-foot threshold: `meta.cuft` now modeled — ≥35 cu ft RACM off facility components (40 CFR 61.145(a)) triggers notification + wait clock and the ≥20% revision rule (`originalCuft`), alongside sq/linear ft; validated and data-quality checked. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/client-gaps?days=30` — starts missing client/customer or split across the two fields (`meta.client` feeds export.csv, `meta.customer` feeds integrations); filed-but-unnamed flagged. Daily-brief line included. See docs/CLIENT_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/evidence-gaps?days=30` — starts claiming survey/quantities/workplan/disposal done or notice filed with no supporting record attached (checklist tick ≠ evidence; seed s3 flagged by design). Daily-brief line included. See docs/EVIDENCE_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/unticked-evidence?days=30` — inverse seam: evidence record attached but checklist item unticked (notice record with no noticeDate included), so readiness blocks on work already evidenced; verify-then-tick warning. Daily-brief line included. See docs/UNTICKED_EVIDENCE.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/future-dated?days=30` — starts with noticeDate/surveyDate/record dated after today (future claim reads as filed/done = false protection; correct date or treat as not-yet-done). Daily-brief line included. See docs/FUTURE_DATED.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/sequence-gaps?days=30` — starts with inverted survey→notice→start order (notice filed before survey date, or survey dated after start; same-day counts in-order). Daily-brief line included. See docs/SEQUENCE_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/record-date-mismatches?days=30` — starts whose dated survey/notice evidence record disagrees with the claimed surveyDate/noticeDate (any exact-date match clears; undated records ignored). Daily-brief line included. See docs/RECORD_DATE_MISMATCH.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/record-sequence-gaps?days=30` — starts whose evidence-record dates contradict the filed order (survey record dated after notice filed, or notice record dated after start; same-day counts in-order). Daily-brief line included. See docs/RECORD_SEQUENCE_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/record-quantity-mismatches?days=30` — starts whose record-stated quantities (`<n> sq ft / linear ft / cu ft` in record title/note) disagree with meta.sqft/linearFt/cuft, revision-scale >=20% flagged (exact match clears; unrecorded meta flagged). Daily-brief line included. See docs/RECORD_QUANTITY_MISMATCH.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/undated-evidence?days=30` — starts whose claimed survey/notice/quantities/workplan/disposal evidence exists but every supporting record is undated (missing/invalid date proves nothing about when; any one dated record clears). Daily-brief line included. See docs/UNDATED_EVIDENCE.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/shared-evidence?days=30` — starts whose dated evidence record (normalized title + date) is also attached to another project (likely wrong-project copy-paste) or duplicated within the same project. Daily-brief line included. See docs/SHARED_EVIDENCE.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/state-mismatches?days=30` — starts whose site address ends in a different state code than recorded, or whose regulatory evidence record names a different state in full (wrong-jurisdiction clock / wrong-state paper). Daily-brief line included. See docs/STATE_MISMATCH.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/zip-gaps?days=30` — starts whose site address is present but carries no valid ZIP (missing, or malformed/truncated like `9810` / broken ZIP+4); no-address jobs stay address_gap's seam. Daily-brief line included. See docs/ZIP_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/pobox-gaps?days=30` — starts whose site address is a mailing address (P.O. Box / PMB / General Delivery), not the physical work location an inspector/crew must find; no-address jobs stay address_gap's seam. Daily-brief line included. See docs/POBOX_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/street-number-gaps?days=30` — starts whose site address carries no street number (street-only or corner/intersection description), so it does not pinpoint the building; PO Box/general-delivery stays pobox_gap's seam, no-address stays address_gap's. Daily-brief line included. See docs/STREET_NUMBER_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/city-gaps?days=30` — starts whose site address names no city (street-to-state or street only), so it does not pinpoint the site; PO Box stays pobox_gap's seam, no-address stays address_gap's. Daily-brief line included. See docs/CITY_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/street-name-gaps?days=30` — starts whose site address carries a house number but names no street (number only, suffix only, or unit only), so it cannot be routed to; no-number stays street_number_gap's seam, PO Box stays pobox_gap's. Daily-brief line included. See docs/STREET_NAME_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/placeholder-gaps?days=30` — starts whose site address looks like a template placeholder (TBD/unknown token, or example-like "123 Main St, Anytown"), which passes every shape check while pointing at no real site; example-like is confirm-me, no-address stays address_gap's seam. Daily-brief line included. See docs/PLACEHOLDER_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/human-confirm-gaps?days=30` — starts whose deadline/fee no human has confirmed against the cited source (filed-unconfirmed first), the deep-research human-confirm step for deadline/fee liability. Daily-brief line included. See docs/HUMAN_CONFIRM_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/unit-gaps?days=30` — starts whose site address names a unit with no unit number (Suite/# alone), so the work area inside the building cannot be found. Daily-brief line included. See docs/UNIT_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/pack-freshness?staleDays=90` — rule-pack database audit: snapshot age vs re-verify threshold + per-pack citation/url/agency/fee-note completeness (the data-maintenance moat). Daily-brief line included. See docs/PACK_FRESHNESS.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/pack-verification?staleDays=90` — per-pack dated content-verification ledger: 24/57 packs stamped verified (15 on 2026-12-28, AK+AL+AR+AS+AZ+CA+CO+CT+DE 2026-12-29), 33 undated (snapshot header only) heading the re-verify queue; host tier is not content verification, so never claim all 57 primary-verified until the queue clears. CSV worklist at `GET /api/pack-verification.csv` (queue order, primary-source URL per pack). See docs/PACK_VERIFICATION.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/pack-provenance` — per-pack source-host audit (primary-gov / law-text / secondary) + upgrade queue; 57/57 primary-gov by host at 2026-12-28, upgrade queue empty (NV dir.nv.gov NAC 618.954/955/958/960, received >=10 calendar days, $100/$400/$1,000, spot-repair $0, $2,000/yr owner cap modeled via ownerFeesPaidYtd, emergency phone 24h + written postmarked 48h; NJ nj.gov DOL notifications guide + ASB-41, >3 sq/lin ft 10 calendar days to both DOL+DOH, $200 to Commissioner of Labor and Workforce Development, DCA Subchapter 8 + DEP dispose notice, rules readopted eff. 2025-02-03 exp. 2032; MT deq.mt.gov MTACP03-R8 + app.mt.gov, AUM fee summed sq+lin+cu $100-$16,000, demo/T&D $100, emergency/ordered $300 noted; MO dnrservices.mo.gov APCP asbestos + forms 780-1226/1923/1556, $200 abatement only at >=160/260/35, courtesy below $0, $100 demolition even if no asbestos; ME maine.gov/dep asbestos forms A/N/R + 38 MRSA 1273/1278/352, fee boundaries corrected <=100 $0 / >=500 $150 / >=1000 $300, single-unit fee exempt, late fee doubled not modeled; FED govinfo.gov CFR 2025-07-01 40 CFR 61.145, sub-threshold demo still notifies, ordered/emergency next working day; OR oregon.gov/deq asbestos forms, Your DEQ Online ASN-1/ASN-6, fee amounts not on forms page; VI dpnr.vi.gov Air Pollution Control Program implements/enforces USVI air requirements incl. 12 V.I.C. ch. 9, EPA Region 2 is NESHAP contact, no fee/delivery stated on DPNR page, fee now verify/null not $0; GU epa.guam.gov/apc Air Pollution Control Program oversees asbestos demo/reno/disposal under 40 CFR 61 Subpart M + AHERA, no fee/delivery stated on page; WY deq.wyoming.gov asbestos page, any-RACM renovation + all facility demolitions, email/fax + mailed hard copy, no fee stated; ND deq.nd.gov SFN 17987 (2/2023), no fee stated on form; LA deq.louisiana.gov AAC-2(a) r10, ADVF $73/$109 per load, $5,000 unlimited option, sub-threshold negative declaration $0; DC doee.dc.gov asbestos-permitting, $641/$1,122 eff. 2009, sub-threshold fee $0; NH gc.nh.gov Env-A 1800, 2026 Type A/B/C $575/$450/$100; UT deq.utah.gov R307-801-11, sub-NESHAP renovation fee $0); host tier only — page content not re-verified for every pack, so do not claim all 57 packs primary-verified. See docs/PACK_PROVENANCE.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/suffix-gaps?days=30` — starts whose site address names a street with no suffix type (St/Ave/Blvd), confirm-me heuristic. Daily-brief line included. See docs/SUFFIX_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/disclaimer-gaps?days=30` — starts without a recorded disclaimer acknowledgement (deep-research liability step), filed-unacknowledged first. Daily-brief line included. See docs/DISCLAIMER_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/direction-gaps?days=30` — starts on a grid street name (Main/Broadway/…) with no pre-directional recorded, confirm-me heuristic. Daily-brief line included. See docs/DIRECTION_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/pack-pin-gaps?days=30` — starts without a current rule-pack snapshot pin (unpinned or stale), filed first. Daily-brief line included. See docs/PACK_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/citation-gaps?days=30` — starts without a recorded rule citation, filed first. Daily-brief line included. See docs/CITATION_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/fee-pin-gaps?days=30` — starts with no fee quoted/paid on record, filed first. Daily-brief line included. See docs/FEE_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/contact-gaps?days=30` — starts without a reachable site/operator contact (missing name, or name with no phone/email), filed first. Daily-brief line included. See docs/CONTACT_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/county-gaps?days=30` — starts without a usable county on record (missing/placeholder/malformed), so the notice may go to the wrong delegated agency; filed first. Daily-brief line included. See docs/COUNTY_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/permit-pin-gaps?days=30` — starts with no permit number on record, filed first. Daily-brief line included. See docs/PERMIT_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/manifest-pin-gaps?days=30` — starts with no manifest number on record, filed first. Daily-brief line included. See docs/MANIFEST_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/credential-pin-gaps?days=30` — starts with no credential number on record, filed first. Daily-brief line included. See docs/CREDENTIAL_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/transporter-pin-gaps?days=30` — starts with no transporter reference on record, filed first. Daily-brief line included. See docs/TRANSPORTER_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/lab-pin-gaps?days=30` — starts with no analytical lab on record, filed first. Daily-brief line included. See docs/LAB_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/inspector-pin-gaps?days=30` — starts with no inspector on record, filed first. Daily-brief line included. See docs/INSPECTOR_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/generator-pin-gaps?days=30` — starts with no generator EPA ID on record, filed first. Daily-brief line included. See docs/GENERATOR_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/waste-profile-pin-gaps?days=30` — starts with no waste profile reference on record, filed first. Daily-brief line included. See docs/WASTE_PROFILE_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/custody-pin-gaps?days=30` — starts with no chain-of-custody reference on record, filed first. Daily-brief line included. See docs/CUSTODY_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/containment-pin-gaps?days=30` — starts with no containment reference on record, filed first. Daily-brief line included. See docs/CONTAINMENT_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/supervisor-pin-gaps?days=30` — starts with no designated supervisor / competent person on record, filed first. Daily-brief line included. See docs/SUPERVISOR_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/insurance-pin-gaps?days=30` — starts with no certificate of insurance reference on record, filed first. Daily-brief line included. See docs/INSURANCE_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/facility-pin-gaps?days=30` — starts with no facility ID on record, filed first. Daily-brief line included. See docs/FACILITY_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/pin-gap-summary/by-state?days=30` — jurisdiction queue for the pin-gap summary: missing pins aggregated per state (stateless bucketed), filed states first, worst start + top pins per state. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary/by-owner?days=30` — owner queue for the pin-gap summary: missing pins aggregated per owner (unowned bucketed), filed owners first, worst start + top pins per owner. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary.csv?days=30` — spreadsheet export of the pin-gap summary (one row per flagged start, missing pins semicolon-joined, formula-injection guarded). See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary/by-owner-state?days=30` — owner × state matrix for the pin-gap summary: one cell per (owner, state) pair (unowned/stateless bucketed), filed cells first, share of missing pins + worst start + top pins per cell. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary/by-state-week?days=30` — state × week matrix for the pin-gap summary: one cell per (state, Monday-start week) pair (stateless bucketed), filed cells first then earliest week, share of missing pins + owners + worst start + top pins per cell. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary/by-owner-week?days=30` — owner × week matrix for the pin-gap summary: one cell per (owner, Monday-start week) pair (unowned bucketed), filed cells first then earliest week, share of missing pins + states + worst start + top pins per cell. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary/by-owner-urgency?days=30` — owner × urgency matrix for the pin-gap summary: one cell per (owner, urgency band) pair (unowned bucketed), filed cells first then overdue-first band order, share of missing pins + states + worst start + top pins per cell. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary/by-state-urgency?days=30` — state × urgency matrix for the pin-gap summary: one cell per (state, urgency band) pair (stateless bucketed), filed cells first then overdue-first band order, share of missing pins + owners + worst start + top pins per cell. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary/fix-queue?days=30&limit=50` — fix queue for the pin-gap summary: one ranked task per missing pin per start (filed first, then soonest, then most-systemic pin), flagging single-fix clears. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary/concentration?days=30` — Pareto view of the pin-gap summary: flagged starts ranked deepest-first with cumulative share of missing pins, plus starts needed to reach 50%/80%. See docs/PIN_GAP_SUMMARY.md.
- `GET /api/pin-gap-summary?days=30` — roll-up of all 21 single-pin reports: starts ranked filed-first by missing-pin count, with per-pin totals. Daily-brief line included. See docs/PIN_GAP_SUMMARY.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/bond-pin-gaps?days=30` — starts with no bond reference on record, filed first. Daily-brief line included. See docs/BOND_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/clearance-pin-gaps?days=30` — starts with no clearance reference on record, filed first. Daily-brief line included. See docs/CLEARANCE_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/disposal-site-pin-gaps?days=30` — starts with no disposal site on record, filed first. Daily-brief line included. See docs/DISPOSAL_SITE_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/survey-pin-gaps?days=30` — starts with no survey reference on record, filed first. Daily-brief line included. See docs/SURVEY_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/closeout-pin-gaps?days=30` — starts with no closeout reference on record, filed first. Daily-brief line included. See docs/CLOSEOUT_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/air-pin-gaps?days=30` — starts with no air sample id on record, filed first. Daily-brief line included. See docs/AIR_PIN_GAP.md. Pricing/WTP hypotheses only; no customer evidence yet.
- `GET /api/zip-mismatches?days=30` — starts whose site ZIP first digit is outside the recorded state's USPS region (TX allows 7/8 for El Paso 885xx; copy-pasted address tail). Daily-brief line included. See docs/ZIP_MISMATCH.md. Pricing/WTP hypotheses only; no customer evidence yet.
