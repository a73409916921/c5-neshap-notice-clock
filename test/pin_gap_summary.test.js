import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryReport,PIN_REPORTS} from "../src/pin_gap_summary.js";
const full={state:"TX",startDate:"2027-01-03",airSampleId:"A1",bondRef:"B1",
 clearanceRef:"C1",closeoutRef:"CO1",containmentRef:"CT1",credentialNumber:"CR1",
 chainOfCustodyRef:"CU1",disposalSite:"D1",facilityId:"F1",feeQuoted:100,
 generatorEpaId:"G1",inspectorName:"I1",insuranceCertRef:"IN1",labName:"L1",
 manifestNumber:"M1",packSnapshotDate:"2026-12-27",permitNumber:"P1",
 supervisorName:"S1",surveyRef:"SV1",transporter:"T1",wasteProfileRef:"W1"};
const db={entities:[
 {id:"1",name:"Bare",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:full},
 {id:"3",name:"FiledBare",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("aggregates all pins per start, filed first",()=>{
 const r=pinGapSummaryReport(db,"2026-12-27");
 assert.equal(r.pinTypes,21);assert.equal(PIN_REPORTS.length,21);
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledBare");
 assert.equal(r.rows[0].missingCount,21);
 assert.equal(r.totalMissingPins,42);
 assert.equal(r.byPin.length,21);
 assert.ok(r.byPin.every(p=>p.flagged===2&&p.filed===1));
 assert.match(r.verdict,/missing 42 pin/);});
test("fully pinned start is clean",()=>{
 const r=pinGapSummaryReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.equal(r.totalMissingPins,0);
 assert.match(r.verdict,/records all 21 pins/);});
test("one missing pin ranks below many, window respected",()=>{
 const almost={id:"4",name:"Almost",meta:{...full,facilityId:"  "}};
 const far={id:"5",name:"Far",meta:{state:"TX",startDate:"2027-06-01"}};
 const r=pinGapSummaryReport({entities:[almost,db.entities[0],far]},"2026-12-27");
 assert.equal(r.flagged,2);
 assert.equal(r.rows[0].name,"Bare");
 assert.deepEqual(r.rows[1].missingPins,["facility"]);});
