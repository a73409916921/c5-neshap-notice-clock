import test from "node:test";import assert from "node:assert/strict";
import {airPinGapReport} from "../src/air_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoSample",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",airSampleId:"AIR-123"}},
 {id:"3",name:"FiledNoSample",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing sample, filed first",()=>{
 const r=airPinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoSample");
 assert.match(r.verdict,/air sample id/);});
test("clean verdict",()=>{
 const r=airPinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its air sample/);});
test("blank sample still flags",()=>{
 const r=airPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",airSampleId:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
