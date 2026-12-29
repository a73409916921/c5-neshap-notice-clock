import test from "node:test";import assert from "node:assert/strict";
import {containmentPinGapReport} from "../src/containment_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoContainment",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",containmentRef:"CONT-2027-001"}},
 {id:"3",name:"FiledNoContainment",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing containment reference, filed first",()=>{
 const r=containmentPinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoContainment");
 assert.match(r.verdict,/containment reference/);});
test("clean verdict",()=>{
 const r=containmentPinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its containment reference/);});
test("blank containment reference still flags",()=>{
 const r=containmentPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",containmentRef:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
