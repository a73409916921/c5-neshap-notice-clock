import test from "node:test";import assert from "node:assert/strict";
import {disclaimerGapReport} from "../src/disclaimer_gap.js";
const db={entities:[
 {id:"1",name:"Unacked",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Acked",meta:{state:"TX",startDate:"2027-01-03",disclaimerAcknowledged:true}},
 {id:"3",name:"FiledUnacked",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags unacknowledged, filed first",()=>{
 const r=disclaimerGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledUnacked");
 assert.match(r.verdict,/disclaimer acknowledgement/);});
test("clean verdict",()=>{
 const r=disclaimerGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/recorded disclaimer/);});
test("out of window excluded",()=>{
 const r=disclaimerGapReport(db,"2026-12-26",{days:5});
 assert.equal(r.flagged,0);});
