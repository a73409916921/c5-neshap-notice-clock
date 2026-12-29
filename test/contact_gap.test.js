import test from "node:test";import assert from "node:assert/strict";
import {contactGapReport} from "../src/contact_gap.js";
const db={entities:[
 {id:"1",name:"NoContact",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Reachable",meta:{state:"TX",startDate:"2027-01-03",contactName:"Sam Reyes",contactPhone:"555-0100"}},
 {id:"3",name:"FiledNoContact",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
 {id:"4",name:"NameOnly",meta:{state:"TX",startDate:"2027-01-04",contactName:"Jo Lee"}},
 {id:"5",name:"EmailOnly",meta:{state:"TX",startDate:"2027-01-06",contact:"Pat Kim",contactEmail:"pat@example.com"}},
]};
test("flags missing and unreachable, filed first",()=>{
 const r=contactGapReport(db,"2026-12-26");
 assert.equal(r.flagged,3);assert.equal(r.filed,1);
 assert.equal(r.missing,2);assert.equal(r.unreachable,1);
 assert.equal(r.rows[0].name,"FiledNoContact");
 assert.match(r.verdict,/reachable site contact/);});
test("clean verdict",()=>{
 const r=contactGapReport({entities:[db.entities[1],db.entities[4]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records a reachable/);});
test("blank name still flags as missing",()=>{
 const r=contactGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",contactName:"  ",contactPhone:"555-0100"}}]},"2026-12-26");
 assert.equal(r.flagged,1);assert.equal(r.rows[0].tier,"missing");});
