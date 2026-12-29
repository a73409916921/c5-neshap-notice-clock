import test from "node:test";import assert from "node:assert/strict";
import {custodyPinGapReport} from "../src/custody_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoCustody",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",chainOfCustodyRef:"COC-2027-001"}},
 {id:"3",name:"FiledNoCustody",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing chain-of-custody reference, filed first",()=>{
 const r=custodyPinGapReport(db,"2026-12-27");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoCustody");
 assert.match(r.verdict,/chain-of-custody reference/);});
test("clean verdict",()=>{
 const r=custodyPinGapReport({entities:[db.entities[1]]},"2026-12-27");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its chain-of-custody reference/);});
test("blank chain-of-custody reference still flags",()=>{
 const r=custodyPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",chainOfCustodyRef:"  "}}]},"2026-12-27");
 assert.equal(r.flagged,1);});
