import test from "node:test";import assert from "node:assert/strict";
import {citationGapReport} from "../src/citation_gap.js";
const db={entities:[
 {id:"1",name:"NoCite",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Cited",meta:{state:"TX",startDate:"2027-01-03",ruleCitation:"40 CFR 61.145"}},
 {id:"3",name:"FiledNoCite",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing citation, filed first",()=>{
 const r=citationGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoCite");
 assert.match(r.verdict,/rule citation/);});
test("clean verdict",()=>{
 const r=citationGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records the rule citation/);});
test("blank citation still flags",()=>{
 const r=citationGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",ruleCitation:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
