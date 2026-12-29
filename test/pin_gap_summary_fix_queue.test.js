import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryFixQueue} from "../src/pin_gap_summary.js";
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
test("fix-queue: filed tasks first, then soonest, pinned excluded",()=>{
 const r=pinGapSummaryFixQueue(db,"2026-12-27");
 assert.equal(r.taskCount,43);assert.equal(r.filedTasks,21);
 assert.equal(r.tasks.length,43);
 assert.ok(r.tasks.slice(0,21).every(t=>t.name==="FiledBare"&&t.noticeFiled));
 assert.equal(r.tasks[21].name,"Bare");assert.equal(r.tasks[42].name,"Almost");
 assert.deepEqual(r.tasks.map(t=>t.rank),Array.from({length:43},(_,i)=>i+1));});
test("fix-queue: systemic pin first within start, clearsStart flagged, limit caps",()=>{
 const r=pinGapSummaryFixQueue(db,"2026-12-27",{limit:5});
 assert.equal(r.tasks.length,5);assert.equal(r.taskCount,43);assert.equal(r.limit,5);
 // facility missing on all 3 flagged starts, every other pin on 2
 assert.equal(r.tasks[0].pin,"facility");assert.equal(r.tasks[0].pinMissingOnStarts,3);
 assert.equal(r.quickWinTasks,1);
 const all=pinGapSummaryFixQueue(db,"2026-12-27");
 const last=all.tasks[42];assert.equal(last.clearsStart,true);assert.equal(last.pin,"facility");
 assert.match(all.verdict,/43 pin fix\(es\) queued/);});
test("fix-queue: clean portfolio has no tasks",()=>{
 const r=pinGapSummaryFixQueue({entities:[db.entities[3]]},"2026-12-27");
 assert.deepEqual(r.tasks,[]);assert.equal(r.taskCount,0);
 assert.match(r.verdict,/no fix queue/);});
