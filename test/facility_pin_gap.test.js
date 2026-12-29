import test from "node:test";import assert from "node:assert/strict";
import {facilityPinGapReport} from "../src/facility_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoFacility",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",facilityId:"FAC-001"}},
 {id:"3",name:"FiledNoFacility",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing facility ID, filed first",()=>{
 const r=facilityPinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoFacility");
 assert.match(r.verdict,/facility ID/);});
test("clean verdict",()=>{
 const r=facilityPinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its facility ID/);});
test("blank facility ID still flags",()=>{
 const r=facilityPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",facilityId:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
