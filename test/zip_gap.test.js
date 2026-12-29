import test from "node:test";import assert from "node:assert/strict";
import {zipGapReport,addressZip} from "../src/zip_gap.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"No Zip",meta:{state:"CO",startDate:"2026-12-29",
   address:"9 Pine Rd, Denver, CO",noticeDate:"2026-12-10"}},
 {id:"2",name:"Truncated Zip",meta:{state:"WA",startDate:"2026-12-27",
   address:"100 Main St, Seattle, WA 9810"}},
 {id:"3",name:"Clean Zip4",meta:{state:"TX",startDate:"2026-12-27",
   address:"2 Elm St, Dallas, TX 75201-1234"}},
 {id:"4",name:"No Address",meta:{state:"OR",startDate:"2026-12-27"}},
 {id:"5",name:"Far Future",meta:{state:"ID",startDate:"2027-03-01",
   address:"1 Elm St, Boise, ID"}},
 {id:"6",name:"Overdue Broken Zip4",meta:{state:"WV",startDate:"2026-12-20",
   address:"5 Oak Ave, Charleston, WV 25301-12"}}]};
test("missing + malformed flagged; valid/no-address/far excluded",()=>{
 const r=zipGapReport(db,"2026-12-26");
 assert.equal(r.flagged,3);assert.equal(r.missing,1);
 assert.equal(r.malformed,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"Overdue Broken Zip4");
 assert.equal(r.rows[0].urgency,"overdue");
 assert.equal(r.rows[0].found,"25301-12");
 const nz=r.rows.find(x=>x.name==="No Zip");
 assert.equal(nz.kind,"missing");assert.equal(nz.noticeFiled,true);
 assert.match(nz.warning,/no ZIP/);
 assert.match(r.verdict,/no valid ZIP/);});
test("addressZip parsing",()=>{
 assert.deepEqual(addressZip("1 A St, Austin, TX 78701"),{kind:"valid",zip:"78701"});
 assert.deepEqual(addressZip("1 A St, Austin, TX 78701-1234."),{kind:"valid",zip:"78701-1234"});
 assert.equal(addressZip("1 A St, Austin, TX 787011").kind,"malformed");
 assert.equal(addressZip("1 A St, Austin, TX 7870").kind,"malformed");
 assert.equal(addressZip("1 A St, Austin, TX").kind,"missing");
 assert.equal(addressZip("Rural Route 5").kind,"missing");
 assert.equal(addressZip(null).kind,"missing");
 assert.equal(addressZip("").kind,"missing");});
test("window configurable; invalid falls back; empty safe",()=>{
 assert.equal(zipGapReport(db,"2026-12-26",{days:2}).flagged,2);
 assert.equal(zipGapReport(db,"2026-12-26",{days:"abc"}).days,30);
 assert.equal(zipGapReport(db,"2026-12-26",{days:90}).flagged,4);
 assert.equal(zipGapReport({},"2026-12-26").flagged,0);
 assert.match(zipGapReport({entities:[db.entities[2]]},"2026-12-26").verdict,/valid ZIP/);});
