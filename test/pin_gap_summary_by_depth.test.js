import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByDepth} from "../src/pin_gap_summary.js";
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
test("by-depth: histogram deepest first, pinned start excluded",()=>{
 const r=pinGapSummaryByDepth(db,"2026-12-27");
 assert.equal(r.flagged,3);assert.equal(r.filed,1);
 assert.deepEqual(r.depths.map(d=>d.missingCount),[21,1]);
 assert.equal(r.depths[0].starts,2);assert.equal(r.depths[0].filed,1);
 assert.equal(r.depths[0].totalMissingPins,42);
 assert.equal(r.depths[1].starts,1);assert.equal(r.depths[1].filed,0);});
test("by-depth: share, owners/states, earliest, top pins, example, totals",()=>{
 const r=pinGapSummaryByDepth(db,"2026-12-27");
 const deep=r.depths[0],quick=r.depths[1];
 assert.equal(deep.shareOfFlaggedPct,66.7);assert.equal(quick.shareOfFlaggedPct,33.3);
 assert.equal(deep.owners,1);assert.equal(deep.states,1);
 assert.equal(deep.earliestInDays,3);
 assert.equal(deep.example.name,"FiledBare");
 assert.deepEqual(quick.topPins,[{pin:"facility",count:1}]);
 assert.equal(r.quickWins,1);assert.equal(r.deepGaps,2);
 assert.match(r.verdict,/one-pin quick win/);});
test("by-depth: clean portfolio has no depths",()=>{
 const r=pinGapSummaryByDepth({entities:[db.entities[3]]},"2026-12-27");
 assert.deepEqual(r.depths,[]);assert.equal(r.quickWins,0);assert.equal(r.deepGaps,0);
 assert.match(r.verdict,/no depth queue/);});
