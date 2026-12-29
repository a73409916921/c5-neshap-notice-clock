import test from "node:test";import assert from "node:assert/strict";
import {wasteProfilePinGapReport} from "../src/waste_profile_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoProfile",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",wasteProfileRef:"WP-2027-001"}},
 {id:"3",name:"FiledNoProfile",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing waste profile reference, filed first",()=>{
 const r=wasteProfilePinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoProfile");
 assert.match(r.verdict,/waste profile reference/);});
test("clean verdict",()=>{
 const r=wasteProfilePinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its waste profile reference/);});
test("blank waste profile reference still flags",()=>{
 const r=wasteProfilePinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",wasteProfileRef:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
