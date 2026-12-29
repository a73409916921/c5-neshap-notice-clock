import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryConcentration} from "../src/pin_gap_summary.js";
const full={state:"TX",startDate:"2027-01-03",owner:"jo",airSampleId:"A1",bondRef:"B1",
 clearanceRef:"C1",closeoutRef:"CO1",containmentRef:"CT1",credentialNumber:"CR1",
 chainOfCustodyRef:"CU1",disposalSite:"D1",facilityId:"F1",feeQuoted:100,
 generatorEpaId:"G1",inspectorName:"I1",insuranceCertRef:"IN1",labName:"L1",
 manifestNumber:"M1",packSnapshotDate:"2026-12-27",permitNumber:"P1",
 supervisorName:"S1",surveyRef:"SV1",transporter:"T1",wasteProfileRef:"W1"};
const db={entities:[
 {id:"1",name:"FiledBare",meta:{state:"TX",startDate:"2027-01-02",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"2",name:"Almost",meta:{...full,state:"OK",owner:"sam",facilityId:"  "}},
 {id:"3",name:"Bare",meta:{state:"TX",startDate:"2026-12-30",owner:"jo"}},
 {id:"4",name:"Pinned",meta:full},
]};
test("concentration: deepest first, filed wins tie, pinned excluded",()=>{
 const r=pinGapSummaryConcentration(db,"2026-12-27");
 assert.equal(r.flagged,3);assert.equal(r.totalMissingPins,43);
 assert.deepEqual(r.points.map(p=>[p.rank,p.name,p.missingCount]),
  [[1,"FiledBare",21],[2,"Bare",21],[3,"Almost",1]]);});
test("concentration: cumulative shares and 50/80 reach",()=>{
 const r=pinGapSummaryConcentration(db,"2026-12-27");
 assert.deepEqual(r.points.map(p=>p.cumulativeSharePct),[48.8,97.7,100]);
 assert.equal(r.top1SharePct,48.8);assert.equal(r.top5SharePct,100);
 assert.deepEqual(r.startsToHalf,{starts:2,shareOfFlaggedPct:66.7,cumulativeSharePct:97.7});
 assert.deepEqual(r.startsTo80Pct,r.startsToHalf);
 assert.match(r.verdict,/2 of 3 flagged start/);});
test("concentration: clean portfolio has no points",()=>{
 const r=pinGapSummaryConcentration({entities:[db.entities[3]]},"2026-12-27");
 assert.deepEqual(r.points,[]);assert.equal(r.startsToHalf,null);
 assert.equal(r.startsTo80Pct,null);assert.equal(r.top1SharePct,0);
 assert.match(r.verdict,/no concentration queue/);});
