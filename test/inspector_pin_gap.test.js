import test from "node:test";import assert from "node:assert/strict";
import {inspectorPinGapReport} from "../src/inspector_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoInspector",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",inspectorName:"Ivy Inspector"}},
 {id:"3",name:"FiledNoInspector",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing inspector, filed first",()=>{
 const r=inspectorPinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoInspector");
 assert.match(r.verdict,/inspector/);});
test("clean verdict",()=>{
 const r=inspectorPinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its inspector/);});
test("blank inspector still flags",()=>{
 const r=inspectorPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",inspectorName:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
