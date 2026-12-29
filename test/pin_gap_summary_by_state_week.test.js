import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByStateWeek} from "../src/pin_gap_summary.js";
const full={state:"TX",startDate:"2027-01-03",owner:"jo",airSampleId:"A1",bondRef:"B1",
 clearanceRef:"C1",closeoutRef:"CO1",containmentRef:"CT1",credentialNumber:"CR1",
 chainOfCustodyRef:"CU1",disposalSite:"D1",facilityId:"F1",feeQuoted:100,
 generatorEpaId:"G1",inspectorName:"I1",insuranceCertRef:"IN1",labName:"L1",
 manifestNumber:"M1",packSnapshotDate:"2026-12-27",permitNumber:"P1",
 supervisorName:"S1",surveyRef:"SV1",transporter:"T1",wasteProfileRef:"W1"};
const db={entities:[
 {id:"1",name:"FiledBare",meta:{state:"TX",startDate:"2027-01-02",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"2",name:"Almost",meta:{...full,state:"OK",startDate:"2027-01-12",owner:"sam",facilityId:"  "}},
 {id:"3",name:"Bare",meta:{state:"TX",startDate:"2026-12-30",owner:"jo"}},
 {id:"4",name:"Pinned",meta:full},
]};
test("by-state-week: one cell per pair, filed cell first, pinned excluded",()=>{
 const r=pinGapSummaryByStateWeek(db,"2026-12-27");
 assert.equal(r.cellCount,2);assert.equal(r.stateCount,2);assert.equal(r.weekCount,2);
 assert.equal(r.flagged,3);assert.equal(r.totalMissingPins,43);
 const [first,second]=r.cells;
 assert.equal(first.state,"TX");assert.equal(first.week,"2026-12-28");
 assert.equal(first.starts,2);assert.equal(first.filed,1);assert.equal(first.owners,1);
 assert.equal(first.totalMissingPins,42);assert.equal(first.avgMissingPerStart,21);
 assert.equal(first.shareOfMissingPct,97.7);assert.equal(first.earliestInDays,3);
 assert.equal(first.worst.name,"FiledBare");assert.equal(first.topPins.length,5);
 assert.ok(first.topPins.every(p=>p.count===2));
 assert.equal(second.state,"OK");assert.equal(second.week,"2027-01-11");
 assert.equal(second.totalMissingPins,1);
 assert.deepEqual(second.topPins,[{pin:"facility",count:1}]);
 assert.match(r.verdict,/first TX week of 2026-12-28 \(42 pin\(s\), 1 filed, 97\.7%/);});
test("by-state-week: stateless bucketed, state normalized, same week merges",()=>{
 const r=pinGapSummaryByStateWeek({entities:[
  {id:"9",name:"NoMeta",meta:{startDate:"2027-01-05"}},
  {id:"10",name:"Lower",meta:{state:" tx ",startDate:"2027-01-05",owner:"jo"}},
  {id:"11",name:"Upper",meta:{state:"TX",startDate:"2027-01-06",owner:"sam"}},
 ]},"2026-12-27");
 assert.equal(r.cellCount,2);assert.equal(r.weekCount,1);assert.equal(r.stateCount,2);
 const tx=r.cells.find(c=>c.state==="TX");
 assert.equal(tx.week,"2027-01-04");assert.equal(tx.starts,2);
 assert.equal(tx.owners,2);assert.equal(tx.totalMissingPins,42);
 const none=r.cells.find(c=>c.state==="(no state)");
 assert.equal(none.week,"2027-01-04");assert.equal(none.starts,1);
 assert.equal(none.totalMissingPins,21);});
test("by-state-week: clean portfolio has no cells",()=>{
 const r=pinGapSummaryByStateWeek({entities:[db.entities[3]]},"2026-12-27");
 assert.deepEqual(r.cells,[]);assert.equal(r.cellCount,0);
 assert.equal(r.stateCount,0);assert.equal(r.weekCount,0);
 assert.match(r.verdict,/no state-week queue/);});
