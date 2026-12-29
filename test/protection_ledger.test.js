
import fs from "node:fs";
import test from "node:test";import assert from "node:assert/strict";
import {protectionLedger,protectionLedgerCsv} from "../src/protection_ledger.js";
const mk=(id,name,meta)=>({id,name,checklist:{},meta:{sqft:500,...meta}});
const db={entities:[
 mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
 mk("2","Late WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-25"}),
 mk("3","Pending WA",{state:"WA",startDate:"2027-03-01"}),
 mk("4","No start",{state:"WA"})],credentials:[],permits:[]};
test("bands: protected / filed-late / pending, no-start skipped",()=>{
 const r=protectionLedger(db,"2026-12-25",{crewSize:4,dayRate:500});
 assert.equal(r.rows.length,3);
 assert.equal(r.counts.protected,1);
 assert.equal(r.counts["filed-late"],1);
 assert.equal(r.counts.pending,1);
 assert.equal(r.protectionRatePct,50);
 const late=r.rows.find(x=>x.band==="filed-late");
 assert.ok(late.slipDays>0);
 assert.equal(late.exposure,late.slipDays*2000);
 assert.match(r.assumptions.note,/Hypothesis/);
});
test("unfiled past deadline is exposed",()=>{
 const past={entities:[mk("9","Past WA",{state:"WA",startDate:"2026-12-20"})]};
 const r=protectionLedger(past,"2026-12-25");
 assert.equal(r.counts["exposed-unfiled"],1);
 assert.ok(r.totalSlipDays>0&&r.totalExposure>0);
});
test("empty portfolio is honest",()=>{
 const r=protectionLedger({entities:[]},"2026-12-25");
 assert.equal(r.rows.length,0);
 assert.equal(r.protectionRatePct,null);
 assert.match(r.verdict,/No projects/);
});

test("csv export with hypothesis-labeled exposure",()=>{
 const csv=protectionLedgerCsv(db,"2026-12-25");
 assert.match(csv,/^name,state,plannedStart,noticeDeadline,noticeDate,band,slipDays,exposureHypothesis/);
 assert.match(csv,/"Protected WA","WA"/);
 assert.match(csv,/"protected"/);
});

test("ledger UI section + fetch wired",()=>{
 const html=fs.readFileSync(new URL("../index.html",import.meta.url),"utf8");
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(html,/id="protection-ledger"/);
 assert.match(html,/protection-ledger\.csv/);
 assert.match(app,/\/api\/protection-ledger/);
});

test("byState rollup",()=>{
 const r=protectionLedger(db,"2026-12-25");
 const wa=r.byState.find(x=>x.state==="WA");
 assert.ok(wa);assert.equal(wa.total,3);
 assert.equal(r.byState.reduce((n,x)=>n+x.total,0),r.rows.length);
});

test("ledger UI renders byState list",()=>{
 const html=fs.readFileSync(new URL("../index.html",import.meta.url),"utf8");
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(html,/id="ledger-states"/);
 assert.match(app,/r\.byState/);
});

test("worst slip + next pending",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.worst);assert.ok(r.worst.slipDays>0);
 assert.equal(r.worst.slipDays,Math.max(...r.rows.map(x=>x.slipDays)));
 if(r.nextPending)assert.equal(r.nextPending.band,"pending");
});

test("ledger UI heads worst/nextPending",()=>{
 const html=fs.readFileSync(new URL("../index.html",import.meta.url),"utf8");
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(html,/id="ledger-heads"/);
 assert.match(app,/r\.worst/);assert.match(app,/r\.nextPending/);
});

test("byMonth trend",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.byMonth.length>=1);
 assert.equal(r.byMonth.reduce((n,x)=>n+x.total,0),r.rows.length);
 const months=r.byMonth.map(x=>x.month);
 assert.deepEqual(months,[...months].sort());
});

test("ledger UI renders byMonth",()=>{
 const html=fs.readFileSync(new URL("../index.html",import.meta.url),"utf8");
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(html,/id="ledger-months"/);
 assert.match(app,/r\.byMonth/);
});

test("protected streak",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.streak.best>=r.streak.current);
 assert.equal(r.streak.decided,r.counts.protected+r.counts["filed-late"]);
});

test("filing lead stats",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.equal(r.filingLead.filed,r.counts.protected+r.counts["filed-late"]);
 assert.equal(r.filingLead.early+r.filingLead.onDeadline+r.filingLead.late,r.filingLead.filed);
});

test("atRisk pending within 3 days",()=>{
 const r=protectionLedger(db,"2026-12-25");
 for(const x of r.atRisk){
  assert.equal(x.band,"pending");
  assert.ok(x.daysToDeadline<=3);
 }
});

test("health score bounded",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.score>=0&&r.health.score<=100);
 assert.ok(["healthy","watch","critical"].includes(r.health.band));
 assert.equal(protectionLedger({},"2026-12-25").health.band,"no-data");
});

test("health drivers sum to unclamped score and name top fix",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(Array.isArray(r.health.drivers)&&r.health.drivers.length>=1);
 const sum=r.health.drivers.reduce((n,d)=>n+d.points,0);
 assert.equal(r.health.score,Math.max(0,Math.min(100,sum)));
 for(const d of r.health.drivers)assert.ok(d.factor&&d.detail);
 const past={entities:[mk("9","Past WA",{state:"WA",startDate:"2026-12-20"})]};
 const rp=protectionLedger(past,"2026-12-25");
 assert.match(rp.health.topFix,/Past WA/);
 assert.ok(rp.health.drivers.some(d=>d.factor==="exposed-unfiled"&&d.points<0));
 assert.deepEqual(protectionLedger({},"2026-12-25").health.drivers,[]);
 assert.equal(protectionLedger({},"2026-12-25").health.topFix,null);
});
test("ledger UI heads show health top fix",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.topFix/);
});
test("health fix plan sequences at-risk then exposed with projected scores",()=>{
 const mix={entities:[
  mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
  mk("9","Past WA",{state:"WA",startDate:"2026-12-20"}),
  mk("2","Soon WA",{state:"WA",startDate:"2027-01-08"})]};
 const r=protectionLedger(mix,"2026-12-25");
 assert.deepEqual(r.health.fixPlan.map(s=>s.kind),["at-risk-pending","exposed-unfiled"]);
 assert.equal(r.health.fixPlan[0].name,"Soon WA");
 assert.equal(r.health.fixPlan[0].gain,10);
 assert.equal(r.health.projectedScore,r.health.fixPlan.at(-1).projectedScore);
 for(const s of r.health.fixPlan)assert.ok(s.action&&s.projectedScore>=0&&s.projectedScore<=100);
 const clean=protectionLedger({entities:[mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"})]},"2026-12-25");
 assert.deepEqual(clean.health.fixPlan,[]);
 assert.equal(clean.health.projectedScore,clean.health.score);
 assert.deepEqual(protectionLedger({},"2026-12-25").health.fixPlan,[]);
 assert.equal(protectionLedger({},"2026-12-25").health.projectedScore,null);
});
test("ledger UI heads show fix plan projection",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.fixPlan/);
 assert.match(app,/projected health/);
});
test("health do-nothing 7d decay forecast",()=>{
 const mix={entities:[
  mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
  mk("2","Soon WA",{state:"WA",startDate:"2027-01-08"})]};
 const r=protectionLedger(mix,"2026-12-25");
 // Soon WA deadline is within 3d today (at-risk -10) and past by +7d
 // (exposed -10): health must never improve by missing a deadline.
 assert.deepEqual(r.health.doNothing7d.newlyExposed,["Soon WA"]);
 assert.equal(r.health.doNothing7d.exposedCount,1);
 assert.equal(r.health.doNothing7d.score,r.health.score);
 const clean=protectionLedger({entities:[mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"})]},"2026-12-25");
 assert.equal(clean.health.doNothing7d.score,clean.health.score);
 assert.deepEqual(clean.health.doNothing7d.newlyExposed,[]);
 const empty=protectionLedger({},"2026-12-25");
 assert.equal(empty.health.doNothing7d.score,null);
 assert.equal(empty.health.doNothing7d.band,"no-data");
});
test("health band-crossing forecast names date + causing project",()=>{
 const db={entities:[
  mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
  mk("2","P1 WA",{state:"WA",startDate:"2027-01-20"}),
  mk("3","P2 WA",{state:"WA",startDate:"2027-01-27"}),
  mk("4","P3 WA",{state:"WA",startDate:"2027-02-03"}),
  mk("5","P4 WA",{state:"WA",startDate:"2027-02-10"}),
  mk("6","P5 WA",{state:"WA",startDate:"2027-02-17"}),
  mk("7","P6 WA",{state:"WA",startDate:"2027-02-24"})]};
 const r=protectionLedger(db,"2026-12-25");
 assert.equal(r.health.score,100);
 // Penalties start 3d before each deadline: 90, 80 (still healthy),
 // then P3 drops health to 70 (watch); P6 drops it to 40 (critical).
 assert.deepEqual(r.health.bandCrossing.next,
  {toBand:"watch",inDays:23,date:"2027-01-17",score:70,causedBy:["P3 WA"]});
 assert.deepEqual(r.health.bandCrossing.critical,
  {toBand:"critical",inDays:44,date:"2027-02-07",score:40,causedBy:["P6 WA"]});
 // One pending can only cost 10: never crosses. Clean/empty: null.
 const one=protectionLedger({entities:[mk("2","P1 WA",{state:"WA",startDate:"2027-01-20"})]},"2026-12-25");
 assert.deepEqual(one.health.bandCrossing,{next:null,critical:null});
 assert.deepEqual(protectionLedger({},"2026-12-25").health.bandCrossing,{next:null,critical:null});
});
test("ledger UI heads show band crossing",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.bandCrossing/);
 assert.match(app,/Band crossing: health drops to/);
});
test("health recovery: minimum filings back to watch/healthy",()=>{
 const soon=i=>mk("s"+i,"Soon"+i+" WA",{state:"WA",startDate:"2027-01-08"});
 const prot=mk("p1","Prot WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"});
 // 6 at-risk: health 40 critical. 1 filing -> 50 watch, 4 -> 80 healthy.
 const crit=protectionLedger({entities:[prot,...[1,2,3,4,5,6].map(soon)]},"2026-12-25");
 assert.equal(crit.health.score,40);
 assert.deepEqual(crit.health.recovery.toWatch,
  {filings:1,score:50,names:["Soon1 WA"],byDate:"2026-12-25"});
 assert.equal(crit.health.recovery.toHealthy.filings,4);
 assert.equal(crit.health.recovery.toHealthy.score,80);
 assert.equal(crit.health.recovery.maxScore,100);
 // Already healthy: zero filings, no date. Empty: nulls.
 const clean=protectionLedger({entities:[prot]},"2026-12-25");
 assert.deepEqual(clean.health.recovery.toHealthy,{filings:0,score:100,names:[],byDate:null});
 assert.deepEqual(protectionLedger({}, "2026-12-25").health.recovery,
  {toWatch:null,toHealthy:null,maxScore:null});
 // Rate sunk by filed-late: filing alone cannot restore healthy.
 const sunk=protectionLedger({entities:[prot,
  ...[1,2,3,4].map(i=>mk("l"+i,"Late"+i+" WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-25"}))]},"2026-12-25");
 assert.equal(sunk.health.recovery.toHealthy,null);
 assert.equal(sunk.health.recovery.maxScore,sunk.health.score);
});
test("ledger UI heads show recovery",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.recovery/);
 assert.match(app,/filing\(s\) by/);
});
test("health nextDrop: first future fall even without a band crossing",()=>{
 const db={entities:[
  mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
  mk("2","P1 WA",{state:"WA",startDate:"2027-01-20"}),
  mk("3","P2 WA",{state:"WA",startDate:"2027-01-27"})]};
 const r=protectionLedger(db,"2026-12-25");
 assert.equal(r.health.score,100);
 assert.deepEqual(r.health.nextDrop,
  {inDays:9,date:"2027-01-03",score:90,drop:10,causedBy:["P1 WA"]});
 // One pending never crosses a band, but the drop is still named.
 const one=protectionLedger({entities:[mk("2","P1 WA",{state:"WA",startDate:"2027-01-20"})]},"2026-12-25");
 assert.deepEqual(one.health.bandCrossing,{next:null,critical:null});
 assert.equal(one.health.nextDrop.score,90);
 // Clamped at 0: further penalties cannot lower health. Empty: null.
 const clamped=protectionLedger({entities:[
  ...Array.from({length:11},(_,i)=>mk("e"+i,"Exp"+i+" WA",{state:"WA",startDate:"2026-12-20"})),
  mk("p","P1 WA",{state:"WA",startDate:"2027-01-20"})]},"2026-12-25");
 assert.equal(clamped.health.score,0);
 assert.equal(clamped.health.nextDrop,null);
 assert.equal(protectionLedger({},"2026-12-25").health.nextDrop,null);
});
test("ledger UI heads show next health drop",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.nextDrop/);
 assert.match(app,/Next health drop:/);
});
test("health recoveryWindow: earliest chosen filing expiry + cost after a miss",()=>{
 const soon=i=>mk("s"+i,"Soon"+i+" WA",{state:"WA",startDate:"2027-01-08"});
 const prot=mk("p1","Prot WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"});
 const crit=protectionLedger({entities:[prot,...[1,2,3,4,5,6].map(soon)]},"2026-12-25");
 // byDate hides it: all chosen deadlines are today, window closes today.
 assert.deepEqual(crit.health.recoveryWindow,
  {closes:"2026-12-25",inDays:0,
   criticalNames:["Soon1 WA","Soon2 WA","Soon3 WA","Soon4 WA"],
   filingsNow:4,filingsAfter:4,scoreAfter:80,maxScoreAfter:80});
 // Already healthy / empty / unreachable: no window.
 assert.equal(protectionLedger({entities:[prot]},"2026-12-25").health.recoveryWindow,null);
 assert.equal(protectionLedger({},"2026-12-25").health.recoveryWindow,null);
 const sunk=protectionLedger({entities:[prot,
  ...[1,2,3,4].map(i=>mk("l"+i,"Late"+i+" WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-25"}))]},
  "2026-12-25");
 assert.equal(sunk.health.recoveryWindow,null);
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.recoveryWindow/);
 assert.match(app,/Recovery window closes/);
});

test("health floor: terminal do-nothing score and earliest day reached",()=>{
 const db={entities:[
  mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
  mk("2","P1 WA",{state:"WA",startDate:"2027-01-20"}),
  mk("3","P2 WA",{state:"WA",startDate:"2027-01-27"})]};
 const r=protectionLedger(db,"2026-12-25");
 assert.deepEqual(r.health.floor,
  {score:80,band:"healthy",inDays:16,date:"2027-01-10",drop:20,pendingPenalties:2});
 // Clamp: floor 0 reached before the last penalty starts.
 const many=protectionLedger({entities:[
  ...Array.from({length:9},(_,i)=>mk("e"+i,"Exp"+i+" WA",{state:"WA",startDate:"2026-12-20"})),
  mk("p1","P1 WA",{state:"WA",startDate:"2027-01-20"}),
  mk("p2","P2 WA",{state:"WA",startDate:"2027-03-01"})]},"2026-12-25");
 assert.equal(many.health.score,10);
 assert.deepEqual(many.health.floor,
  {score:0,band:"critical",inDays:9,date:"2027-01-03",drop:10,pendingPenalties:2});
 // No future penalty / empty: null, never restates current score.
 assert.equal(protectionLedger({entities:[db.entities[0]]},"2026-12-25").health.floor,null);
 assert.equal(protectionLedger({},"2026-12-25").health.floor,null);
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.floor/);
 assert.match(app,/Health floor:/);
});

test("health trajectory: every do-nothing drop day, clamp-aware",()=>{
 const db={entities:[
  mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
  mk("2","P1 WA",{state:"WA",startDate:"2027-01-20"}),
  mk("3","P2 WA",{state:"WA",startDate:"2027-01-27"})]};
 const r=protectionLedger(db,"2026-12-25");
 assert.deepEqual(r.health.trajectory,[
  {inDays:9,date:"2027-01-03",score:90,band:"healthy",stepDrop:10,dropFromToday:10,causedBy:["P1 WA"]},
  {inDays:16,date:"2027-01-10",score:80,band:"healthy",stepDrop:10,dropFromToday:20,causedBy:["P2 WA"]}]);
 // First step is nextDrop, last step is the floor.
 assert.equal(r.health.trajectory[0].date,r.health.nextDrop.date);
 assert.equal(r.health.trajectory.at(-1).score,r.health.floor.score);
 // Clamp: penalty starts after health hits 0 are omitted, not zero drops.
 const many=protectionLedger({entities:[
  ...Array.from({length:9},(_,i)=>mk("e"+i,"Exp"+i+" WA",{state:"WA",startDate:"2026-12-20"})),
  mk("p1","P1 WA",{state:"WA",startDate:"2027-01-20"}),
  mk("p2","P2 WA",{state:"WA",startDate:"2027-03-01"})]},"2026-12-25");
 assert.deepEqual(many.health.trajectory.map(x=>[x.inDays,x.score,x.stepDrop]),[[9,0,10]]);
 // No future penalty / empty: empty, never restates current score.
 assert.deepEqual(protectionLedger({entities:[db.entities[0]]},"2026-12-25").health.trajectory,[]);
 assert.deepEqual(protectionLedger({},"2026-12-25").health.trajectory,[]);
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.trajectory/);
 assert.match(app,/Health trajectory:/);
 const brief=fs.readFileSync(new URL("../src/daily_brief.js",import.meta.url),"utf8");
 assert.match(brief,/protectionHealthTrajectorySteps/);
 assert.match(brief,/Health trajectory:/);
});

test("health bandExposure30d: days per band over next 30d do-nothing",()=>{
 const db={entities:[
  mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
  mk("2","P1 WA",{state:"WA",startDate:"2027-01-20"}),
  mk("3","P2 WA",{state:"WA",startDate:"2027-01-27"}),
  mk("4","P3 WA",{state:"WA",startDate:"2027-02-03"})]};
 const r=protectionLedger(db,"2026-12-25");
 // 100 ->90 (d9) ->80 (d16) ->70 watch (d23): 23 healthy, 7 watch.
 assert.deepEqual(r.health.bandExposure30d,{days:30,healthy:23,watch:7,critical:0,
  worstBand:"watch",firstWatch:{inDays:23,date:"2027-01-17"},firstCritical:null});
 assert.equal(r.health.bandExposure30d.healthy+r.health.bandExposure30d.watch
  +r.health.bandExposure30d.critical,30);
 // Already critical: whole window critical, firstCritical is today.
 const bad=protectionLedger({entities:Array.from({length:9},(_,i)=>
  mk("e"+i,"Exp"+i+" WA",{state:"WA",startDate:"2026-12-20"}))},"2026-12-25");
 assert.deepEqual([bad.health.bandExposure30d.critical,bad.health.bandExposure30d.worstBand,
  bad.health.bandExposure30d.firstCritical.inDays],[30,"critical",0]);
 // No data: null, never invented days.
 assert.equal(protectionLedger({},"2026-12-25").health.bandExposure30d,null);
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/bandExposure30d/);assert.match(app,/Band exposure 30d:/);
 const brief=fs.readFileSync(new URL("../src/daily_brief.js",import.meta.url),"utf8");
 assert.match(brief,/protectionBandExposureCriticalDays/);
 assert.match(brief,/Band exposure 30d:/);
});

test("health scoreExposure30d: area under do-nothing curve",()=>{
 const db={entities:[
  mk("1","Protected WA",{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}),
  mk("2","P1 WA",{state:"WA",startDate:"2027-01-20"}),
  mk("3","P2 WA",{state:"WA",startDate:"2027-01-27"}),
  mk("4","P3 WA",{state:"WA",startDate:"2027-02-03"})]};
 const r=protectionLedger(db,"2026-12-25");
 // 9d@100 + 7d@90 + 7d@80 + 7d@70 = 2580/30 avg 86; lost 420 point-days.
 assert.deepEqual(r.health.scoreExposure30d,{days:30,avgScore:86,minScore:70,pointDaysLost:420,daysBelowToday:21});
 // Flat healthy: avg = today, nothing lost.
 const flat=protectionLedger({entities:[db.entities[0]]},"2026-12-25");
 assert.deepEqual(flat.health.scoreExposure30d,{days:30,avgScore:100,minScore:100,pointDaysLost:0,daysBelowToday:0});
 // No data: null, never invented.
 assert.equal(protectionLedger({},"2026-12-25").health.scoreExposure30d,null);
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/scoreExposure30d/);assert.match(app,/Score exposure 30d:/);
 const brief=fs.readFileSync(new URL("../src/daily_brief.js",import.meta.url),"utf8");
 assert.match(brief,/protectionScoreExposurePointDaysLost30d/);
 assert.match(brief,/Score exposure 30d:/);
});

test("health halfLife bounded or null",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.halfLife===null||r.health.halfLife.score<=r.health.score/2);
 assert.equal(protectionLedger({},"2026-12-25").health.halfLife,null);
});

test("health decayRate30d non-negative",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.decayRate30d.pointsPerWeek>=0);
 assert.equal(protectionLedger({},"2026-12-25").health.decayRate30d,null);
});

test("health stabilityDays bounded",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.stabilityDays>=0&&r.health.stabilityDays<=180);
 assert.equal(protectionLedger({},"2026-12-25").health.stabilityDays,null);
});

test("health steepestDrop consistent",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.steepestDrop===null||r.health.steepestDrop.drop===r.health.steepestDrop.from-r.health.steepestDrop.to);
 assert.equal(protectionLedger({},"2026-12-25").health.steepestDrop,null);
});

test("health dropCount30d bounded",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.dropCount30d>=0&&r.health.dropCount30d<=r.health.trajectory.length);
 assert.equal(protectionLedger({},"2026-12-25").health.dropCount30d,null);
});

test("health avgDrop30d bounded",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.avgDrop30d>=0);
 assert.equal(protectionLedger({},"2026-12-25").health.avgDrop30d,null);
});

test("health totalDrop30d consistent",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(Math.abs(r.health.totalDrop30d-r.health.avgDrop30d*r.health.dropCount30d)<=1);
 assert.equal(protectionLedger({},"2026-12-25").health.totalDrop30d,null);
});

test("health minDrop30d bounded",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.minDrop30d>=0&&r.health.minDrop30d<=r.health.avgDrop30d+0.1);
 assert.equal(protectionLedger({},"2026-12-25").health.minDrop30d,null);
});

test("health medianDrop30d bounded",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.medianDrop30d>=r.health.minDrop30d);
 assert.equal(protectionLedger({},"2026-12-25").health.medianDrop30d,null);
});

test("health longestQuietStretch30d bounded and consistent",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.longestQuietStretch30d>=0&&r.health.longestQuietStretch30d<=30);
 // no drop in window <=> full 30-day quiet stretch
 const dropsInWindow=r.health.trajectory.filter(t=>t.inDays<30).length;
 assert.equal(r.health.longestQuietStretch30d===30,dropsInWindow===0);
 assert.equal(protectionLedger({},"2026-12-25").health.longestQuietStretch30d,null);
});

test("health longestQuietWindow30d locates the stretch",()=>{
 const r=protectionLedger(db,"2026-12-25");const w=r.health.longestQuietWindow30d;
 assert.equal(w.days,r.health.longestQuietStretch30d);
 if(w.days){assert.ok(w.startInDays>=0&&w.startInDays+w.days<=30);
  assert.equal((Date.parse(w.endDate)-Date.parse(w.startDate))/86400e3,w.days-1);
  // no drop day inside the window
  for(const t of r.health.trajectory)assert.ok(t.inDays<w.startInDays||t.inDays>=w.startInDays+w.days);}
 assert.equal(protectionLedger({},"2026-12-25").health.longestQuietWindow30d,null);
});

test("health spreadDrop30d bounded",()=>{
 const r=protectionLedger(db,"2026-12-25");
 assert.ok(r.health.spreadDrop30d>=0);
 assert.equal(protectionLedger({},"2026-12-25").health.spreadDrop30d,null);
});

test("health quietDayCount30d total drop-free days",()=>{
 const r=protectionLedger(db,"2026-12-25");
 const dropDays=new Set(r.health.trajectory.filter(t=>t.inDays<30).map(t=>t.inDays)).size;
 assert.equal(r.health.quietDayCount30d,30-dropDays);
 assert.ok(r.health.quietDayCount30d>=r.health.longestQuietStretch30d);
 assert.equal(protectionLedger({},"2026-12-25").health.quietDayCount30d,null);
});

test("health worstDropWeek30d is the max rolling 7-day drop cluster",()=>{
 const r=protectionLedger(db,"2026-12-25");const w=r.health.worstDropWeek30d;
 let best=0;for(let s=0;s<=23;s++)best=Math.max(best,
  r.health.trajectory.filter(t=>t.inDays>=s&&t.inDays<s+7)
   .reduce((n,t)=>n+(t.stepDrop||0),0));
 assert.equal(w.points,best);
 assert.ok(w.points<=r.health.totalDrop30d||w.points>=0);
 if(w.drops){assert.ok(w.startInDays>=0&&w.startInDays<=23);
  assert.equal((Date.parse(w.endDate)-Date.parse(w.startDate))/86400e3,6);
  const inWeek=r.health.trajectory.filter(t=>t.inDays>=w.startInDays&&t.inDays<w.startInDays+7);
  assert.equal(w.drops,inWeek.length);
  assert.equal(w.points,inWeek.reduce((n,t)=>n+(t.stepDrop||0),0));}
 else assert.equal(w.startDate,null);
 assert.equal(protectionLedger({},"2026-12-25").health.worstDropWeek30d,null);
});
