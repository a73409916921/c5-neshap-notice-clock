import test from "node:test";import assert from "node:assert/strict";
import {clearancePinGapReport} from "../src/clearance_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoClearance",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",clearanceRef:"CLR-2027-001"}},
 {id:"3",name:"FiledNoClearance",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing clearance reference, filed first",()=>{
 const r=clearancePinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoClearance");
 assert.match(r.verdict,/clearance reference/);});
test("clean verdict",()=>{
 const r=clearancePinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its clearance reference/);});
test("blank clearance reference still flags",()=>{
 const r=clearancePinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",clearanceRef:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
