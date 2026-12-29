import test from "node:test";import assert from "node:assert/strict";
import {dailyBrief} from "../src/daily_brief.js";
const db={entities:[{id:"a",name:"Late",meta:{state:"TX",startDate:"2026-12-20",sqft:200},checklist:{}}]};
test("overdue in act-today + text",()=>{const r=dailyBrief(db,"2026-12-24");
 assert.equal(r.actToday.length,1);assert.match(r.text,/ACT TODAY: Late/);});
test("empty safe",()=>{const r=dailyBrief({},"2026-12-24");assert.equal(r.actToday.length,0);
 assert.match(r.text,/0 act-today/);});
test("note nothing sent",()=>assert.match(dailyBrief(db,"2026-12-24").note,/nothing sent/));
test("brief includes start gate counts",()=>{
 const r=dailyBrief({}, "2026-12-24");
 assert.deepEqual(r.gate,{go:0,risk:0,noGo:0});
 assert.match(r.text,/Start gate: 0 GO/);
});
test("brief carries idle exposure",()=>{
 const r=dailyBrief({entities:[{id:"1",name:"WA Job",
  checklist:{survey:true,notice:true,quantities:true,workplan:true,disposal:true},
  meta:{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01",sqft:500}}],
  credentials:[],permits:[]},"2026-12-24");
 assert.ok(r.idleExposure>0);assert.match(r.text,/Idle-day exposure/);
});
test("brief carries forced slip",()=>{
 const r=dailyBrief({entities:[{id:"l",name:"Late TX",meta:{state:"TX",startDate:"2027-01-05"}}]},"2026-12-24");
 assert.ok(r.forcedSlipDays>0);assert.equal(r.slippingJobs,1);
 assert.match(r.text,/Forced slip: 1 job/);
 const clean=dailyBrief({},"2026-12-24");
 assert.equal(clean.forcedSlipDays,0);assert.match(clean.text,/Forced slip: none/);});
test("daily brief carries crew conflicts",()=>{
 const db={entities:[
  {id:"1",name:"Job A",meta:{state:"WA",crew:"Crew 1",startDate:"2027-01-04",durationDays:5}},
  {id:"2",name:"Job B",meta:{state:"WA",crew:"Crew 1",startDate:"2027-01-06",durationDays:3}}]};
 const b=dailyBrief(db,"2026-12-24");
 assert.equal(b.crewConflicts,1);assert.match(b.text,/Crew conflicts: 1/);});
test("daily brief carries confirmation gaps",()=>{
 const db={entities:[
  {id:"1",name:"Filed Job",meta:{state:"WA",noticeDate:"2026-12-10",startDate:"2027-01-05"}}]};
 const b=dailyBrief(db,"2026-12-24");
 assert.equal(b.confirmationGaps,1);assert.match(b.text,/Confirmation gaps: 1/);});
test("daily brief carries survey flags",()=>{
 const db={entities:[{id:"1",name:"No Survey Job",meta:{state:"WA",startDate:"2027-01-10"}}]};
 const b=dailyBrief(db,"2026-12-24");
 assert.equal(b.surveyFlags,1);assert.match(b.text,/Surveys: 1 missing\/stale/);});
test("daily brief carries week-ahead starts",()=>{
 const db={entities:[{id:"1",name:"Soon Job",meta:{state:"WA",startDate:"2026-12-28"}}]};
 const b=dailyBrief(db,"2026-12-24");
 assert.equal(b.weekStarts,1);assert.match(b.text,/Week ahead: 1 start/);});
test("daily brief carries notice revisions",()=>{
 const db={entities:[{id:"1",name:"Moved Job",meta:{state:"WA",noticeDate:"2026-12-10",filedStartDate:"2027-01-05",startDate:"2027-01-02"}}]};
 const b=dailyBrief(db,"2026-12-24");
 assert.equal(b.noticeRevisions,1);assert.match(b.text,/Notice revisions: 1/);});
test("daily brief carries owner gaps",()=>{
 const db={entities:[{id:"1",name:"Unowned Job",meta:{state:"WA",startDate:"2027-01-10"}}]};
 const b=dailyBrief(db,"2026-12-24");
 assert.equal(b.ownerGaps,1);assert.match(b.text,/Owner gaps: 1/);});
test("daily brief carries crew gaps",()=>{
 const db={entities:[{id:"1",name:"Uncrewed Job",meta:{state:"WA",startDate:"2026-12-28",owner:"Sam"}}]};
 const b=dailyBrief(db,"2026-12-24");
 assert.equal(b.crewGaps,1);assert.match(b.text,/Crew gaps: 1/);});
test("daily brief carries disposal gaps",()=>{
 const db={entities:[{id:"1",name:"No Disposal Job",meta:{state:"WA",startDate:"2026-12-28"},checklist:{disposal:false}}]};
 const b=dailyBrief(db,"2026-12-24");
 assert.equal(b.disposalGaps,1);assert.match(b.text,/Disposal gaps: 1/);});
test("daily brief checklist board",()=>{
 const b=dailyBrief({entities:[{id:"1",name:"Partial",meta:{state:"WA",startDate:"2027-01-05"},checklist:{survey:true}}]},"2026-12-24");
 assert.equal(b.checklistTotal,1);assert.equal(b.checklistComplete,0);
 assert.match(b.text,/Checklist board: 0\/1/);});
test("daily brief start months",()=>{
 const b=dailyBrief({entities:[{id:"1",name:"A",meta:{state:"WA",startDate:"2027-01-05"}}]},"2026-12-24");
 assert.equal(b.startMonthTotal,1);assert.equal(b.startMonthUnfiled,1);
 assert.match(b.text,/Start months: 1/);});
test("daily brief start states",()=>{
 const b=dailyBrief({entities:[{id:"1",name:"A",meta:{state:"WA",startDate:"2027-01-05"}}]},"2026-12-24");
 assert.equal(b.startStateTotal,1);assert.equal(b.startStateUnfiled,1);assert.equal(b.startStates,1);
 assert.match(b.text,/Start states: 1/);});
test("daily brief start weekdays",()=>{
 const b=dailyBrief({entities:[{id:"1",name:"A",meta:{state:"WA",startDate:"2027-01-04"}}]},"2026-12-24");
 assert.equal(b.startWeekdayTotal,1);assert.match(b.text,/Start weekdays: Mon:1/);});
test("daily brief start kinds",()=>{
 const b=dailyBrief({entities:[{id:"1",name:"A",meta:{state:"WA",startDate:"2027-01-04",kind:"demolition"}}]},"2026-12-24");
 assert.equal(b.startKindTotal,1);assert.match(b.text,/Start kinds: demolition:1/);});
test("daily brief start crews",()=>{
 const b=dailyBrief({entities:[{id:"1",name:"A",meta:{state:"WA",startDate:"2027-01-04",crew:"Alpha"}}]},"2026-12-24");
 assert.equal(b.startCrewTotal,1);assert.equal(b.startCrewUnfiled,1);
 assert.match(b.text,/Start crews: Alpha:1/);});
test("brief start leads",()=>{const db={entities:[{meta:{startDate:"2027-01-05"}}]};
 const b=dailyBrief(db,"2027-01-01");
 assert.equal(b.startLeadTotal,1);assert.equal(b.startLeadTightUnfiled,1);
 assert.match(b.text,/Start leads:/);});
test("brief start workload",()=>{const db={entities:[{meta:{startDate:"2027-01-04",durationDays:3}}]};
 const b=dailyBrief(db,"2027-01-01");
 assert.equal(b.startCrewDays,3);assert.equal(b.startUnfiledCrewDays,3);
 assert.match(b.text,/Start workload:/);});
test("brief start durations",()=>{const db={entities:[{meta:{startDate:"2027-01-04",durationDays:5}}]};
 const b=dailyBrief(db,"2027-01-01");
 assert.equal(b.startDurationTotal,1);assert.match(b.text,/Start durations:/);});
test("brief start quarters",()=>{const db={entities:[{meta:{startDate:"2027-04-05"}}]};
 const b=dailyBrief(db,"2027-01-01");
 assert.equal(b.startQuarterTotal,1);assert.equal(b.startQuarterUnfiled,1);
 assert.match(b.text,/Start quarters: 2027-Q2:1/);});
test("brief start years",()=>{const db={entities:[{meta:{startDate:"2028-01-05",noticeDate:"2027-12-01"}}]};
 const b=dailyBrief(db,"2027-01-01");
 assert.equal(b.startYearTotal,1);assert.equal(b.startYearUnfiled,0);
 assert.match(b.text,/Start years: 2028:1 \(0 unfiled\)/);});
test("brief start decades",()=>{const db={entities:[{meta:{startDate:"2027-01-04"}}]};
 const b=dailyBrief(db,"2027-01-01");
 assert.equal(b.startDecadeTotal,1);assert.match(b.text,/Start decades:/);});
test("brief start halves",()=>{const db={entities:[{meta:{startDate:"2027-02-01"}}]};
 const b=dailyBrief(db,"2027-01-01");
 assert.equal(b.startHalfTotal,1);assert.match(b.text,/Start halves:/);
 assert.equal(b.startCenturyTotal,1);assert.match(b.text,/Start centuries:/);
 assert.equal(b.startMillenniumTotal,1);assert.match(b.text,/Start millennia:/);});
test("daily brief start eons",()=>{
 const r=dailyBrief(db,"2026-12-25");
 assert.ok("startEonTotal" in r);assert.match(r.text,/Start eons:/);});
test("daily brief start eras",()=>{
 const r=dailyBrief(db,"2026-12-25");
 assert.ok("startEraTotal" in r);assert.match(r.text,/Start eras:/);});

test("daily brief carries protection ledger line + fields",()=>{
 const r=dailyBrief(db,"2026-12-24");
 assert.match(r.text,/Protection ledger:/);
 assert.equal(typeof r.protectionProtected,"number");
 assert.equal(typeof r.protectionStreak,"number");
 assert.ok(r.protectionBestStreak>=r.protectionStreak);
 assert.ok(r.protectionAvgLeadDays===null||typeof r.protectionAvgLeadDays==="number");
 assert.equal(typeof r.protectionAtRisk,"number");
 assert.ok(r.protectionHealthHalfLifeInDays===null||typeof r.protectionHealthHalfLifeInDays==="number");
 assert.ok(r.protectionHealthDecayPointsPerWeek===null||r.protectionHealthDecayPointsPerWeek>=0);
 assert.ok(r.protectionHealthStabilityDays===null||r.protectionHealthStabilityDays>=0);
 assert.ok(r.protectionHealthSteepestDrop===null||r.protectionHealthSteepestDrop>0);
 assert.ok(r.protectionHealthDropCount30d===null||r.protectionHealthDropCount30d>=0);
 assert.ok(r.protectionHealthAvgDrop30d===null||r.protectionHealthAvgDrop30d>=0);
 assert.ok(r.protectionHealthTotalDrop30d===null||r.protectionHealthTotalDrop30d>=0);
 assert.ok(r.protectionHealthMinDrop30d===null||r.protectionHealthMinDrop30d>=0);
 assert.ok(r.protectionHealthMedianDrop30d===null||r.protectionHealthMedianDrop30d>=0);
 assert.ok(r.protectionHealthSpreadDrop30d===null||r.protectionHealthSpreadDrop30d>=0);
 assert.ok(r.protectionHealthLongestQuietStretch30d===null||(r.protectionHealthLongestQuietStretch30d>=0&&r.protectionHealthLongestQuietStretch30d<=30));
 assert.ok(r.protectionHealthLongestQuietWindowStart===null||/^\d{4}-\d{2}-\d{2}$/.test(r.protectionHealthLongestQuietWindowStart));
 assert.ok((r.protectionHealthLongestQuietWindowStart===null)===(r.protectionHealthLongestQuietWindowEnd===null));
 assert.ok(r.protectionHealthQuietDayCount30d===null||(r.protectionHealthQuietDayCount30d>=0&&r.protectionHealthQuietDayCount30d<=30));
 assert.ok(r.protectionHealthWorstDropWeekPoints===null||r.protectionHealthWorstDropWeekPoints>=0);
 assert.ok((r.protectionHealthWorstDropWeekStart===null)===(r.protectionHealthWorstDropWeekEnd===null));
 assert.equal(typeof r.protectionExposed,"number");
 assert.ok(r.protectionHealthScore===null||(r.protectionHealthScore>=0&&r.protectionHealthScore<=100));
 assert.ok(["healthy","watch","critical","no-data"].includes(r.protectionHealthBand));
 assert.match(r.text,/Health \d+\/100|Protection ledger:/);
});

test("daily brief carries ledger top fix, omitted when none",()=>{
 const past={entities:[{id:"9",name:"Past WA",kind:"project",meta:{state:"WA",startDate:"2026-12-20"}}]};
 const r=dailyBrief(past,"2026-12-25");
 assert.match(r.protectionTopFix,/Past WA/);assert.match(r.text,/Top fix:.*Past WA/);
 const empty=dailyBrief({},"2026-12-25");
 assert.equal(empty.protectionTopFix,null);assert.doesNotMatch(empty.text,/Top fix:/);
});

test("daily brief carries ledger fix plan + projected health, omitted when none",()=>{
 const past={entities:[{id:"9",name:"Past WA",kind:"project",meta:{state:"WA",startDate:"2026-12-20"}}]};
 const r=dailyBrief(past,"2026-12-25");
 assert.ok(r.protectionFixPlanSteps>=1);
 assert.ok(r.protectionProjectedHealthScore>=0&&r.protectionProjectedHealthScore<=100);
 assert.match(r.text,/Fix plan: \d+ filing\(s\) → projected health \d+\/100/);
 const empty=dailyBrief({},"2026-12-25");
 assert.equal(empty.protectionFixPlanSteps,0);
 assert.equal(empty.protectionProjectedHealthScore,null);
 assert.doesNotMatch(empty.text,/Fix plan:/);
});

test("daily brief carries do-nothing 7d decay only when health drops",()=>{
 const soon={entities:[{id:"2",name:"Soon WA",kind:"project",meta:{state:"WA",startDate:"2027-01-12"}}]};
 const r=dailyBrief(soon,"2026-12-25");
 assert.equal(typeof r.protectionDoNothing7dScore,"number");
 assert.equal(typeof r.protectionNewlyExposed7d,"number");
 assert.ok(r.protectionDoNothing7dScore<r.protectionHealthScore);
 assert.match(r.text,/Do nothing 7d → health \d+\/100/);
 const empty=dailyBrief({},"2026-12-25");
 assert.equal(empty.protectionDoNothing7dScore,null);
 assert.equal(empty.protectionNewlyExposed7d,0);
 assert.doesNotMatch(empty.text,/Do nothing 7d/);
});

test("daily brief carries band crossing within 14d, omitted when none",()=>{
 const db={entities:[
  {id:"1",name:"A WA",kind:"project",meta:{state:"WA",startDate:"2027-01-13"}},
  {id:"2",name:"B WA",kind:"project",meta:{state:"WA",startDate:"2027-01-14"}},
  {id:"3",name:"C WA",kind:"project",meta:{state:"WA",startDate:"2027-01-15"}}]};
 const r=dailyBrief(db,"2026-12-25");
 assert.equal(r.protectionBandCrossingInDays,4);
 assert.equal(r.protectionBandCrossingToBand,"watch");
 assert.equal(r.protectionBandCrossingDate,"2026-12-29");
 assert.match(r.text,/Band crossing: health drops to watch in 4d \(2026-12-29\) if C WA not filed\./);
 const empty=dailyBrief({},"2026-12-25");
 assert.equal(empty.protectionBandCrossingInDays,null);
 assert.equal(empty.protectionBandCrossingToBand,null);
 assert.doesNotMatch(empty.text,/Band crossing/);
});

test("daily brief carries minimum recovery to healthy, omitted when healthy/empty",()=>{
 const soon=i=>({id:"s"+i,name:"Soon"+i+" WA",kind:"project",meta:{state:"WA",startDate:"2027-01-08"}});
 const db={entities:[{id:"p1",name:"Prot WA",kind:"project",meta:{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}},
  ...[1,2,3].map(soon)]};
 const r=dailyBrief(db,"2026-12-25");
 assert.equal(r.protectionHealthScore,70);
 assert.equal(r.protectionRecoveryFilings,1);
 assert.equal(r.protectionRecoveryByDate,"2026-12-25");
 assert.match(r.text,/Recovery: 1 filing\(s\) by 2026-12-25 restores healthy \(→80\/100\)\./);
 const empty=dailyBrief({},"2026-12-25");
 assert.equal(empty.protectionRecoveryFilings,null);
 assert.equal(empty.protectionRecoveryMaxScore,null);
 assert.doesNotMatch(empty.text,/Recovery:/);
});

test("daily brief carries next health drop within 14d, omitted when none",()=>{
 const db={entities:[{id:"1",name:"A WA",kind:"project",meta:{state:"WA",startDate:"2027-01-13"}}]};
 const r=dailyBrief(db,"2026-12-25");
 assert.equal(r.protectionNextDropInDays,2);
 assert.equal(r.protectionNextDropDate,"2026-12-27");
 assert.equal(r.protectionNextDropScore,90);
 assert.match(r.text,/Next health drop: \u219290\/100 in 2d \(2026-12-27\) if A WA not filed\./);
 const empty=dailyBrief({},"2026-12-25");
 assert.equal(empty.protectionNextDropInDays,null);
 assert.doesNotMatch(empty.text,/Next health drop/);
});

test("daily brief carries recovery window closing date + filings after a miss",()=>{
 const soon=i=>({id:"s"+i,name:"Soon"+i+" WA",kind:"project",meta:{state:"WA",startDate:"2027-01-08"}});
 const db={entities:[{id:"p1",name:"Prot WA",kind:"project",meta:{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01"}},
  ...[1,2,3].map(soon)]};
 const r=dailyBrief(db,"2026-12-25");
 assert.equal(r.protectionRecoveryWindowCloses,"2026-12-25");
 assert.equal(r.protectionRecoveryWindowInDays,0);
 assert.equal(r.protectionRecoveryFilingsAfter,1);
 assert.match(r.text,/Recovery window closes 2026-12-25 \(Soon1 WA\): miss it and healthy needs 1 further filing\(s\)\./);
 const empty=dailyBrief({},"2026-12-25");
 assert.equal(empty.protectionRecoveryWindowCloses,null);
 assert.doesNotMatch(empty.text,/Recovery window/);
});
