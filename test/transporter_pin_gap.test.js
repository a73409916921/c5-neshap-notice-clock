import test from "node:test";import assert from "node:assert/strict";
import {transporterPinGapReport} from "../src/transporter_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoRef",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",transporter:"Acme Hauling"}},
 {id:"3",name:"FiledNoRef",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing ref, filed first",()=>{
 const r=transporterPinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoRef");
 assert.match(r.verdict,/transporter/);});
test("clean verdict",()=>{
 const r=transporterPinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its transporter/);});
test("blank ref still flags",()=>{
 const r=transporterPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",transporter:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
