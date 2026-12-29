import test from "node:test";import assert from "node:assert/strict";
import {supervisorPinGapReport} from "../src/supervisor_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoSupervisor",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",supervisorName:"Sam Supervisor"}},
 {id:"3",name:"FiledNoSupervisor",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing designated supervisor, filed first",()=>{
 const r=supervisorPinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoSupervisor");
 assert.match(r.verdict,/designated supervisor/);});
test("clean verdict",()=>{
 const r=supervisorPinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its designated supervisor/);});
test("blank supervisor name still flags",()=>{
 const r=supervisorPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",supervisorName:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
