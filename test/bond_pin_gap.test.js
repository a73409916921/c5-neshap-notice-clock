import test from "node:test";import assert from "node:assert/strict";
import {bondPinGapReport} from "../src/bond_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoBond",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",bondRef:"BOND-2027-001"}},
 {id:"3",name:"FiledNoBond",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing bond reference, filed first",()=>{
 const r=bondPinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoBond");
 assert.match(r.verdict,/bond reference/);});
test("clean verdict",()=>{
 const r=bondPinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its bond reference/);});
test("blank bond ref still flags",()=>{
 const r=bondPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",bondRef:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
