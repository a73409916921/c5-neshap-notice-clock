import test from "node:test";import assert from "node:assert/strict";
import {stateMismatchReport,addressState} from "../src/state_mismatch.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Alpha Renovation",meta:{state:"WA",startDate:"2026-12-29",
   address:"100 Main St, Austin, TX 78701",noticeDate:"2026-12-10"},
  records:[{title:"Texas notice confirmation",date:"2026-12-10"},
           {title:"Washington survey report",date:"2026-12-01"},
           {title:"Crew lunch in Texas",date:"2026-12-02"}]},
 {id:"2",name:"Beta Demolition",meta:{state:"WV",startDate:"2027-01-05",
   address:"5 Oak Ave, Charleston, WV 25301"},
  records:[{title:"West Virginia demolition permit",date:"2026-12-15"}]},
 {id:"3",name:"Clean Job",meta:{state:"CO",startDate:"2026-12-27",
   address:"9 Pine Rd, Denver, CO"},
  records:[{title:"Colorado survey report",date:"2026-12-01"}]},
 {id:"4",name:"Far Future",meta:{state:"OR",startDate:"2027-03-01",
   address:"1 Elm St, Boise, ID 83702"},records:[]},
 {id:"5",name:"Overdue Record",meta:{state:"TX",startDate:"2026-12-20",
   address:"2 Elm St, Dallas, TX 75201"},
  records:[{title:"Oklahoma abatement notification",date:"2026-12-05"}]}]};
test("address + record state mismatches flagged; clean/WV-substring/non-regulatory excluded",()=>{
 const r=stateMismatchReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.address,1);assert.equal(r.record,2);
 assert.equal(r.rows[0].name,"Overdue Record");assert.equal(r.rows[0].urgency,"overdue");
 const alpha=r.rows.find(x=>x.name==="Alpha Renovation");
 assert.equal(alpha.addressMismatch,true);assert.equal(alpha.recordMismatch,true);
 assert.equal(alpha.issues.length,2);
 assert.match(alpha.warning,/wrong jurisdiction/);
 assert.match(r.verdict,/different state than recorded/);});
test("addressState parsing",()=>{
 assert.equal(addressState("100 Main, Austin, tx 78701-1234"),"TX");
 assert.equal(addressState("100 Main, Austin, TX"),"TX");
 assert.equal(addressState("100 Main, Austin"),null);
 assert.equal(addressState("100 Main, Austin, ZZ 00000"),null);
 assert.equal(addressState(null),null);});
test("window configurable; invalid falls back; empty safe",()=>{
 assert.equal(stateMismatchReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(stateMismatchReport(db,"2026-12-26",{days:"abc"}).days,30);
 assert.equal(stateMismatchReport(db,"2026-12-26",{days:90}).flagged,3);
 assert.equal(stateMismatchReport({}, "2026-12-26").flagged,0);
 assert.match(stateMismatchReport({entities:[db.entities[2]]},"2026-12-26").verdict,/No start/);});
