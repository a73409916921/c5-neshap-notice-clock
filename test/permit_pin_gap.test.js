import test from "node:test";import assert from "node:assert/strict";
import {permitPinGapReport} from "../src/permit_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoPermit",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",permitNumber:"P-123"}},
 {id:"3",name:"FiledNoPermit",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing permit, filed first",()=>{
 const r=permitPinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoPermit");
 assert.match(r.verdict,/permit number/);});
test("clean verdict",()=>{
 const r=permitPinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its permit/);});
test("blank permit still flags",()=>{
 const r=permitPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",permitNumber:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
