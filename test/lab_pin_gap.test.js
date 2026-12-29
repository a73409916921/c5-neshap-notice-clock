import test from "node:test";import assert from "node:assert/strict";
import {labPinGapReport} from "../src/lab_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoLab",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",labName:"Acme Analytical"}},
 {id:"3",name:"FiledNoLab",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing lab, filed first",()=>{
 const r=labPinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoLab");
 assert.match(r.verdict,/analytical lab/);});
test("clean verdict",()=>{
 const r=labPinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its analytical lab/);});
test("blank lab still flags",()=>{
 const r=labPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",labName:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
