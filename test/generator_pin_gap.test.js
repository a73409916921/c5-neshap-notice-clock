import test from "node:test";import assert from "node:assert/strict";
import {generatorPinGapReport} from "../src/generator_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoGenerator",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",generatorEpaId:"TXD000000001"}},
 {id:"3",name:"FiledNoGenerator",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing generator EPA ID, filed first",()=>{
 const r=generatorPinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoGenerator");
 assert.match(r.verdict,/generator EPA ID/);});
test("clean verdict",()=>{
 const r=generatorPinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its generator EPA ID/);});
test("blank generator EPA ID still flags",()=>{
 const r=generatorPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",generatorEpaId:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
