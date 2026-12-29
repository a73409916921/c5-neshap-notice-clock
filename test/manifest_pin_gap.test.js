import test from "node:test";import assert from "node:assert/strict";
import {manifestPinGapReport} from "../src/manifest_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoManifest",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",manifestNumber:"M-123"}},
 {id:"3",name:"FiledNoManifest",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing manifest, filed first",()=>{
 const r=manifestPinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoManifest");
 assert.match(r.verdict,/manifest number/);});
test("clean verdict",()=>{
 const r=manifestPinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its manifest/);});
test("blank manifest still flags",()=>{
 const r=manifestPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",manifestNumber:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
