import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByStateUrgency} from "../src/pin_gap_summary.js";
const full={state:"TX",startDate:"2027-01-03",owner:"jo",airSampleId:"A1",bondRef:"B1",
 clearanceRef:"C1",closeoutRef:"CO1",containmentRef:"CT1",credentialNumber:"CR1",
 chainOfCustodyRef:"CU1",disposalSite:"D1",facilityId:"F1",feeQuoted:100,
 generatorEpaId:"G1",inspectorName:"I1",insuranceCertRef:"IN1",labName:"L1",
 manifestNumber:"M1",packSnapshotDate:"2026-12-27",permitNumber:"P1",
 supervisorName:"S1",surveyRef:"SV1",transporter:"T1",wasteProfileRef:"W1"};
const db={entities:[
 {id:"1",name:"FiledBare",meta:{state:"TX",startDate:"2027-01-02",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"2",name:"Almost",meta:{...full,state:"OK",startDate:"2027-01-12",owner:"sam",facilityId:"  "}},
 {id:"3",name:"Bare",meta:{state:"OK",startDate:"2026-12-30",owner:"jo"}},
 {id:"4",name:"Pinned",meta:full},
]};
test("by-state-urgency: one cell per pair, filed cell first, pinned excluded",()=>{
 const r=pinGapSummaryByStateUrgency(db,"2026-12-27");
 assert.equal(r.cellCount,3);assert.equal(r.stateCount,2);assert.equal(r.bucketCount,2);
 assert.equal(r.flagged,3);assert.equal(r.totalMissingPins,43);
 const [first,second,third]=r.cells;
 assert.equal(first.state,"TX");assert.equal(first.bucket,"due-0-7d");
 assert.equal(first.starts,1);assert.equal(first.filed,1);assert.equal(first.owners,1);
 assert.equal(first.totalMissingPins,21);assert.equal(first.avgMissingPerStart,21);
 assert.equal(first.shareOfMissingPct,48.8);assert.equal(first.earliestInDays,6);
 assert.equal(first.worst.name,"FiledBare");assert.equal(first.topPins.length,5);
 assert.ok(first.topPins.every(p=>p.count===1));
 assert.equal(second.state,"OK");assert.equal(second.bucket,"due-0-7d");
 assert.equal(second.filed,0);assert.equal(second.totalMissingPins,21);
 assert.equal(third.state,"OK");assert.equal(third.bucket,"due-15d-plus");
 assert.equal(third.totalMissingPins,1);
 assert.deepEqual(third.topPins,[{pin:"facility",count:1}]);
 assert.match(r.verdict,/first TX due-0-7d \(21 pin\(s\), 1 filed, 48\.8%/);});
test("by-state-urgency: stateless overdue first, state normalized, same band merges",()=>{
 const r=pinGapSummaryByStateUrgency({entities:[
  {id:"9",name:"NoMeta",meta:{startDate:"2026-12-20"}},
  {id:"10",name:"Spaced",meta:{state:" tx ",startDate:"2027-01-05",owner:"jo"}},
  {id:"11",name:"Plain",meta:{state:"TX",startDate:"2027-01-06",owner:"sam"}},
 ]},"2026-12-27");
 assert.equal(r.cellCount,2);assert.equal(r.bucketCount,2);assert.equal(r.stateCount,2);
 assert.equal(r.cells[0].state,"(no state)");assert.equal(r.cells[0].bucket,"overdue");
 assert.equal(r.cells[0].earliestInDays,-7);assert.equal(r.cells[0].totalMissingPins,21);
 const tx=r.cells.find(c=>c.state==="TX");
 assert.equal(tx.bucket,"due-8-14d");assert.equal(tx.starts,2);
 assert.equal(tx.owners,2);assert.equal(tx.totalMissingPins,42);});
test("by-state-urgency: clean portfolio has no cells",()=>{
 const r=pinGapSummaryByStateUrgency({entities:[db.entities[3]]},"2026-12-27");
 assert.deepEqual(r.cells,[]);assert.equal(r.cellCount,0);
 assert.equal(r.stateCount,0);assert.equal(r.bucketCount,0);
 assert.match(r.verdict,/no state-urgency queue/);});
