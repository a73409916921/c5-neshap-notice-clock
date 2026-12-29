import test from "node:test";import assert from "node:assert/strict";
import {streetNumberGapReport,streetNumberKind} from "../src/street_number_gap.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"No Number Site",meta:{state:"TX",startDate:"2026-12-29",
   address:"Elm Street, Dallas, TX 75201",noticeDate:"2026-12-10"}},
 {id:"2",name:"Corner Site",meta:{state:"WA",startDate:"2026-12-27",
   address:"Elm St & 5th Ave, Seattle, WA 98101"}},
 {id:"3",name:"Numbered Site",meta:{state:"TX",startDate:"2026-12-27",
   address:"2 Elm St, Dallas, TX 75201-1234"}},
 {id:"4",name:"PO Box Site",meta:{state:"CO",startDate:"2026-12-27",
   address:"P.O. Box 412, Denver, CO 80201"}},
 {id:"5",name:"No Address",meta:{state:"OR",startDate:"2026-12-27"}},
 {id:"6",name:"Far Future",meta:{state:"ID",startDate:"2027-03-01",
   address:"Main Street, Boise, ID 83701"}},
 {id:"7",name:"Overdue Corner",meta:{state:"WV",startDate:"2026-12-20",
   address:"Corner of Kanawha Blvd and Summers St, Charleston, WV 25301"}}]};
test("noNumber + intersection flagged; numbered/pobox/no-address/far excluded",()=>{
 const r=streetNumberGapReport(db,"2026-12-26");
 assert.equal(r.flagged,3);assert.equal(r.noNumber,1);
 assert.equal(r.intersection,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"Overdue Corner");
 assert.equal(r.rows[0].urgency,"overdue");
 const nn=r.rows.find(x=>x.name==="No Number Site");
 assert.equal(nn.kind,"noNumber");assert.equal(nn.noticeFiled,true);
 assert.match(nn.warning,/no street number|house number/);
 assert.match(r.verdict,/no street number/);});
test("streetNumberKind parsing",()=>{
 assert.equal(streetNumberKind("123 Main St, Austin, TX 78701").kind,"numbered");
 assert.equal(streetNumberKind("123A Main St, Austin, TX").kind,"numbered");
 assert.equal(streetNumberKind("123-125 Main St, Austin, TX").kind,"numbered");
 assert.equal(streetNumberKind("N123 Main St, Austin, TX").kind,"numbered");
 assert.equal(streetNumberKind("Main St, Austin, TX 78701").kind,"noNumber");
 assert.equal(streetNumberKind("5th Ave & Main St, Austin, TX").kind,"intersection");
 assert.equal(streetNumberKind("PO Box 12, Austin, TX 78701").kind,"mailing");
 assert.equal(streetNumberKind(null).kind,"numbered");
 assert.equal(streetNumberKind("").kind,"numbered");});
test("window configurable; invalid falls back; empty safe",()=>{
 assert.equal(streetNumberGapReport(db,"2026-12-26",{days:2}).flagged,2);
 assert.equal(streetNumberGapReport(db,"2026-12-26",{days:"abc"}).days,30);
 assert.equal(streetNumberGapReport(db,"2026-12-26",{days:90}).flagged,4);
 assert.equal(streetNumberGapReport({},"2026-12-26").flagged,0);
 assert.match(streetNumberGapReport({entities:[db.entities[2]]},"2026-12-26").verdict,/street number/);});
