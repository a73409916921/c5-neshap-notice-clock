import test from "node:test";import assert from "node:assert/strict";
import {insurancePinGapReport} from "../src/insurance_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoInsurance",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",insuranceCertRef:"COI-2027-001"}},
 {id:"3",name:"FiledNoInsurance",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing insurance certificate reference, filed first",()=>{
 const r=insurancePinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoInsurance");
 assert.match(r.verdict,/certificate of insurance reference/);});
test("clean verdict",()=>{
 const r=insurancePinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its certificate of insurance reference/);});
test("blank insurance cert ref still flags",()=>{
 const r=insurancePinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",insuranceCertRef:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
