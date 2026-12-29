import test from "node:test";import assert from "node:assert/strict";
import {poboxGapReport,addressKind} from "../src/pobox_gap.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"PO Box Site",meta:{state:"CO",startDate:"2026-12-29",
   address:"P.O. Box 412, Denver, CO 80201",noticeDate:"2026-12-10"}},
 {id:"2",name:"PMB Site",meta:{state:"WA",startDate:"2026-12-27",
   address:"PMB 88, Seattle, WA 98101"}},
 {id:"3",name:"Street Site",meta:{state:"TX",startDate:"2026-12-27",
   address:"2 Elm St, Dallas, TX 75201-1234"}},
 {id:"4",name:"No Address",meta:{state:"OR",startDate:"2026-12-27"}},
 {id:"5",name:"Far Future",meta:{state:"ID",startDate:"2027-03-01",
   address:"PO Box 9, Boise, ID 83701"}},
 {id:"6",name:"Overdue General Delivery",meta:{state:"WV",startDate:"2026-12-20",
   address:"General Delivery, Charleston, WV 25301"}}]};
test("poBox + generalDelivery flagged; street/no-address/far excluded",()=>{
 const r=poboxGapReport(db,"2026-12-26");
 assert.equal(r.flagged,3);assert.equal(r.poBox,2);
 assert.equal(r.generalDelivery,1);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"Overdue General Delivery");
 assert.equal(r.rows[0].urgency,"overdue");
 const po=r.rows.find(x=>x.name==="PO Box Site");
 assert.equal(po.kind,"poBox");assert.equal(po.noticeFiled,true);
 assert.match(po.warning,/mailing address/);
 assert.match(r.verdict,/mailing address/);});
test("addressKind parsing",()=>{
 assert.equal(addressKind("PO Box 12, Austin, TX 78701").kind,"poBox");
 assert.equal(addressKind("Post Office Box 3, Austin, TX").kind,"poBox");
 assert.equal(addressKind("100 Main St, PO Box 4, Austin, TX").kind,"poBox");
 assert.equal(addressKind("Gen Del, Austin, TX 78701").kind,"generalDelivery");
 assert.equal(addressKind("100 Boxwood Ln, Austin, TX 78701").kind,"physical");
 assert.equal(addressKind("1 A St, Austin, TX 78701").kind,"physical");
 assert.equal(addressKind(null).kind,"physical");
 assert.equal(addressKind("").kind,"physical");});
test("window configurable; invalid falls back; empty safe",()=>{
 assert.equal(poboxGapReport(db,"2026-12-26",{days:2}).flagged,2);
 assert.equal(poboxGapReport(db,"2026-12-26",{days:"abc"}).days,30);
 assert.equal(poboxGapReport(db,"2026-12-26",{days:90}).flagged,4);
 assert.equal(poboxGapReport({},"2026-12-26").flagged,0);
 assert.match(poboxGapReport({entities:[db.entities[2]]},"2026-12-26").verdict,/physical location/);});
