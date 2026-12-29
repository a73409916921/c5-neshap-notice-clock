import test from "node:test";import assert from "node:assert/strict";
import {packPinGapReport} from "../src/pack_pin_gap.js";
const db={entities:[
 {id:"1",name:"Unpinned",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Current",meta:{state:"TX",startDate:"2027-01-03",packSnapshotDate:"2026-12-22"}},
 {id:"3",name:"StaleFiled",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20",packSnapshotDate:"2026-11-01"}},
]};
test("flags unpinned and stale, filed first",()=>{
 const r=packPinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.unpinned,1);assert.equal(r.stalePin,1);
 assert.equal(r.rows[0].name,"StaleFiled");
 assert.match(r.verdict,/rule-pack pin/);});
test("clean verdict",()=>{
 const r=packPinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/current rule-pack snapshot/);});
test("newer pin clears",()=>{
 const r=packPinGapReport({entities:[{id:"9",name:"Newer",meta:{startDate:"2027-01-05",packSnapshotDate:"2027-01-01"}}]},"2026-12-26");
 assert.equal(r.flagged,0);});
