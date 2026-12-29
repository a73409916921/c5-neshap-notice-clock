# Schedule-protection ledger

`GET /api/protection-ledger` — proof pack for the deep-research ROI
story: a wrong/late filing idles a crew, so sell schedule protection,
not fine avoidance.

For every project with a computable notice deadline:

- **protected** — notice filed on/before the deadline; start kept.
- **filed-late** — filed after the deadline; slip days = filing minus
  deadline.
- **exposed-unfiled** — still unfiled past the deadline; slip grows
  day-for-day until filed.
- **pending** — unfiled, deadline not yet reached.

Returns counts, `protectionRatePct` (protected ÷ decided filings),
total slip days, and hypothesis dollar exposure
(slip days × crew size × day rate; defaults 5 × $650, overridable in
code). Rates are hypotheses — no customer evidence. Guidance only,
not legal advice; verify notice periods and waiver/emergency rules
with the delegated authority.

`health` = composite 0–100 score (hypothesis weights), with `drivers`
(points per factor, summing to the unclamped score, naming the
at-risk/exposed projects), `topFix` (the single filing that
recovers the most health first; null when nothing is at risk/exposed),
and `fixPlan` (sequenced filings — at-risk pending in deadline order,
then exposed-unfiled worst-slip first — each with `projectedScore`/`gain`
re-running the same hypothesis formula assuming that step and all prior
steps are done; filing an exposed notice lands as filed-late, so its
step can show negative gain: the penalty stops but the rate hit lands).
`projectedScore` = score after the whole plan (current score when the
plan is empty, null with no data). UI heads show the plan length and
projected health. `doNothing7d` re-runs the formula 7 days out if
nobody files (newly exposed named). `bandCrossing` goes further: a
pending project's penalty starts when its deadline enters the 3-day
at-risk window and never lifts, so do-nothing health drops only on
those start days — `bandCrossing.next` / `.critical` name the exact
future date health first drops into watch (<80) / critical (<50),
the score then, and the project(s) causing it (null when it never
drops that far, or already has). Daily brief carries the crossing
fields and a text line when it lands within 14 days; UI heads show it. `recovery` is the inverse: the minimum filings
(`toWatch` >=50 / `toHealthy` >=80, names + `byDate` — today if an
exposed filing is included, else the last chosen at-risk deadline,
null date when already in band) that lift health back, searching
filing counts ascending with at-risk filings preferred (they always
beat exposed filings at equal count under the hypothesis formula);
a null target means filing alone cannot reach that band, with
`maxScore` the best any filing subset reaches. Daily brief and UI
heads show the recovery line when health is below healthy. `nextDrop` names the
first future penalty-start day health actually falls (inDays/date/score/drop/
causedBy) even when no band is crossed and `bandCrossing` stays silent; null
when no pending penalty remains or health is already clamped at 0. Daily brief
carries the fields and a text line within 14 days (suppressed when the band-
crossing line already names that date); UI heads show it.
`atRisk` = pending starts with deadline within 3 days.
`filingLead` = avg days filed before deadline (negative = late).
`streak` = current/best consecutive protected decided starts.
`worst` names the largest slip; `nextPending` the nearest unfiled deadline.
`byMonth` trends bands by planned-start month.
`byState` rolls the same bands up per jurisdiction (exposure hypothesis).
CSV export: `GET /api/protection-ledger.csv` (exposure column labeled hypothesis).

Source: `src/protection_ledger.js`, tests
`test/protection_ledger.test.js`. Read-only, no contact.

`recoveryWindow` names when that cheap path expires: `recovery.byDate`
is the last chosen deadline, but the earliest chosen at-risk filing
expires first, and missing it turns a protected filing into a
filed-late one. It reports `closes`/`inDays`, the `criticalNames`
expiring that day, `filingsNow`, and the recomputed minimum
(`filingsAfter` further filings, `scoreAfter`, `maxScoreAfter`; null
filings = healthy unreachable by filing after the miss). Null when
already healthy, unreachable, or the recovery set has no at-risk
filing. Daily brief carries the fields + a text line; UI heads show it.
`floor` is the terminal do-nothing health once every pending penalty
has started (score/band/drop/pendingPenalties) plus the earliest
inDays/date it is reached — earlier than the last penalty start when
the score clamps at 0. Null when no future penalty remains or the
floor is not below today's score. Daily brief carries the fields and
a text line within 30 days; UI heads show it.
`trajectory` is the full do-nothing step timeline between today and
the floor: every future day health actually falls (inDays/date/score/
band/stepDrop/dropFromToday/causedBy), clamp-aware so penalty starts
after the score hits 0 are omitted rather than shown as zero drops;
empty when no future penalty can lower health. `nextDrop` is its
first step and `floor` its last. Daily brief carries step count +
final score/date and a text line for 2+ drops landing within 30 days;
UI heads show the 2+ drop line.
`bandExposure30d` counts how many of the next 30 days (today + 29)
do-nothing health spends healthy/watch/critical, with worstBand and
firstWatch/firstCritical offsets (0 = already there); null with no
data. Trajectory says when health falls, this says how long it stays
down. Daily brief carries the day counts + a text line when critical
days loom; UI heads show the same line.
`scoreExposure30d` is the area under that curve: average and minimum
do-nothing score over the next 30 days, point-days lost vs holding
today's score, and days below today — depth, where bandExposure30d
counts duration. Null with no data. Daily brief carries avg/min/
point-days-lost + a text line when points are lost and no critical
days already headline it; UI heads show the same line.
Pricing/WTP/health weights remain hypotheses; no customer evidence.

`health.halfLife` = days until do-nothing score first reaches half of today (180d horizon, null if never). Guidance only, not legal advice.
`health.decayRate30d` = do-nothing health points lost per week over next 30d. Guidance only, not legal advice.
`health.stabilityDays` = days do-nothing health holds at today's score (180 cap). Guidance only, not legal advice.
`health.steepestDrop` = largest single do-nothing health drop and its date. Guidance only, not legal advice.
`health.dropCount30d` = number of do-nothing health drops in next 30d. Guidance only, not legal advice.
`health.avgDrop30d` = average do-nothing health drop size in next 30d. Guidance only, not legal advice.
`health.totalDrop30d` = total do-nothing health points lost in next 30d. Guidance only, not legal advice.
`health.minDrop30d` = smallest do-nothing health drop in next 30d. Guidance only, not legal advice.
`health.medianDrop30d` = median do-nothing health drop in next 30d. Guidance only, not legal advice.
`health.spreadDrop30d` = largest minus smallest do-nothing health drop in next 30d. Guidance only, not legal advice.
`health.longestQuietStretch30d` = longest run of consecutive days in the today+29 window with no do-nothing health drop (30 = no drop in window; null with no data). Distinct from `stabilityDays`, which measures only the run starting today. Daily brief carries it as `protectionHealthLongestQuietStretch30d`; UI heads show it when drops interrupt the window. `health.longestQuietWindow30d` locates that stretch — `{days,startInDays,startDate,endDate}` (first longest run, endDate inclusive; null dates when days=0, null with no data) — carried in the daily brief as `protectionHealthLongestQuietWindowStart/End` and shown in UI heads, so a planner sees when the breathing room falls, not just its length. Guidance only, not legal advice.
`health.quietDayCount30d` = total drop-free days in the today+29 window (30 = no drop day; null with no data), however scattered — distinct from `longestQuietStretch30d`, the longest consecutive run. Daily brief carries it as `protectionHealthQuietDayCount30d`; UI heads show it when drops interrupt the window. Guidance only, not legal advice.
`health.worstDropWeek30d` = largest total do-nothing health points lost in any rolling 7-day window inside the today+29 window — `{points,drops,startInDays,startDate,endDate}` (earliest window wins ties; null dates when no drop, null with no data). Distinct from `steepestDrop` (single day) and `totalDrop30d` (whole window): this locates the crunch week. Daily brief carries it as `protectionHealthWorstDropWeekPoints/Drops/Start/End`; UI heads show it when at least two drops cluster in that week. Guidance only, not legal advice.
