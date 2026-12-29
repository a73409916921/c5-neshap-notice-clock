import test from "node:test";import assert from "node:assert/strict";
import {humanConfirmGapReport} from "../src/human_confirm_gap.js";
const db={entities:[
 {id:"1",name:"FiledUnconfirmed",meta:{state:"TX",startDate:"2027-01-05",noticeDate:"2026-12-20"}},
 {id:"2",name:"UnfiledUnconfirmed",meta:{state:"TX",startDate:"2027-01-03"}},
 {id:"3",name:"Confirmed",meta:{state:"TX",startDate:"2027-01-04",humanConfirmed:true,humanConfirmedBy:"Alex"}},
 {id:"4",name:"Far",meta:{state:"TX",startDate:"2027-03-01"}},
]};
test("flags unconfirmed, filed first",()=>{
 const r=humanConfirmGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);assert.equal(r.unfiled,1);
 assert.equal(r.rows[0].name,"FiledUnconfirmed");
 assert.match(r.rows[0].warning,/already filed/);});
test("confirmed clears; clean verdict",()=>{
 const r=humanConfirmGapReport({entities:[db.entities[2]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/human-confirmed/);});
test("window respected",()=>{
 assert.equal(humanConfirmGapReport(db,"2026-12-26",{days:5}).flagged,0);});
