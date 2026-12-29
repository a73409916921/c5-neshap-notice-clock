# County gaps

`GET /api/county-gaps?days=30` (daily-brief line + counts included).

`city_gap` checks the address names a city and `state_mismatch`
checks the state code, but nothing recorded the county. Many state
notification forms ask for the county outright, and in delegated
states (AZ "county programs differ — check county first", WA local
clean-air agencies, CO county health departments) the county decides
which agency the notice goes to and sometimes which form/fee
applies. A start with no county on record can be filed to the wrong
agency and read as timely while the correct agency never got it.

Rules:

- Field read: `meta.county`. A trailing County/Parish/Borough suffix
  is accepted and stripped for the normalized name.
- Kinds: `missing` (nothing recorded), `placeholder`
  (TBD/unknown/N/A), `malformed` (digits, or just the word "County").
- This checks a usable county is recorded, not that it is the
  correct county for the address (no geocoding table to get wrong).
- Only starts within the window (default 30 days, hypothesis) are
  rows; filed-but-countyless sorts ahead within the same start day.
- Counts: `flagged`, `missing`, `placeholder`, `malformed`, `filed`.

Read-only; nobody is contacted. Pricing/WTP are hypotheses; no
customer evidence yet. Not legal advice.

Run: `node --test test/county_gap.test.js` (full suite: `node --test`).
