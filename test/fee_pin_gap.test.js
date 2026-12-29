import test from "node:test";import assert from "node:assert/strict";
import {feePinGapReport} from "../src/fee_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoFee",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"FeePinned",meta:{state:"TX",startDate:"2027-01-03",feeQuoted:250}},
 {id:"3",name:"FiledNoFee",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
 {id:"4",name:"ZeroFee",meta:{state:"TX",startDate:"2027-01-04",feeQuoted:0}},
]};
test("flags missing fee, filed first, zero clears",()=>{
 const r=feePinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoFee");
 assert.match(r.verdict,/fee quoted\/paid/);});
test("clean verdict",()=>{
 const r=feePinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records the fee/);});
test("negative fee still flags",()=>{
 const r=feePinGapReport({entities:[{id:"9",name:"Neg",meta:{startDate:"2027-01-05",feeQuoted:-5}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
