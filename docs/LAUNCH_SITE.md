# Launch site (Round 13, 2026-12-22)

## Run
```bash
node scripts/build-site.mjs   # regenerate site/ from src/rules.js (57 packs)
node src/server.js            # http://localhost:8000/site/  (app at /, demo at /demo.html)
node --test                   # full suite
```
State pages: /site/ca.html /site/ny.html /site/tx.html /site/wa.html /site/il.html
Waitlist: POST /api/waitlist {name,email,firm} → data/waitlist.json (dedupe by email, validation);
GET /api/waitlist.csv exports CSV. No external service, nothing deployed, nobody contacted.

## Real vs hypothesis
Real: 57 rule packs with agency/citation/source URL (snapshot 2026-12-22, verify before filing,
not legal advice); deadline+fee calculator reusing pack logic (src/site.js, tested);
searchable coverage table generated from all packs; local waitlist with dedupe + CSV.
Hypothesis: pricing $29/project or $149/firm/mo list (founding pilot $79/mo, first project free);
demand/willingness-to-pay unvalidated — zero customers contacted.
Caveats: CA pack = South Coast AQMD, WA = PSCAA-focused; local programs may add rules;
GU fee and a few fee schedules flagged verify in pack notes.

## Screenshots
- ../screenshots/c5-site1.webp — landing hero/problem/how-it-works
- ../screenshots/c5-site2.webp — state-coverage table (calculator is above it on the page)
