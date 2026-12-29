import test from "node:test";import assert from "node:assert/strict";
import {zipMismatchReport,addressZip,ZIP_REGION} from "../src/zip_mismatch.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Alpha Renovation",meta:{state:"WA",startDate:"2026-12-29",
   address:"100 Main St, Seattle, WA 78701",noticeDate:"2026-12-10"},records:[]},
 {id:"2",name:"El Paso Job",meta:{state:"TX",startDate:"2027-01-05",
   address:"5 Oak Ave, El Paso, TX 88501"},records:[]},
 {id:"3",name:"Clean Job",meta:{state:"CO",startDate:"2026-12-27",
   address:"9 Pine Rd, Denver, CO 80202-1234"},records:[]},
 {id:"4",name:"No Zip Job",meta:{state:"OR",startDate:"2026-12-28",
   address:"1 Elm St, Portland, OR"},records:[]},
 {id:"5",name:"Malformed Job",meta:{state:"TX",startDate:"2026-12-20",
   address:"2 Elm St, Dallas, TX 7520"},records:[]},
 {id:"6",name:"Far Future",meta:{state:"WA",startDate:"2027-03-01",
   address:"3 Fir St, Seattle, WA 10001"},records:[]}]};
test("region flagged; TX-885/clean/no-ZIP/malformed excluded",()=>{
 const r=zipMismatchReport(db,"2026-12-26");
 assert.equal(r.flagged,1);assert.equal(r.region,1);
 assert.equal(r.rows[0].name,"Alpha Renovation");assert.equal(r.rows[0].urgency,"critical");
 const alpha=r.rows.find(x=>x.name==="Alpha Renovation");
 assert.equal(alpha.regionMismatch,true);
 assert.equal(alpha.issues[0].expectedRegion,"9");
 assert.match(alpha.warning,/copy-pasted/);
 assert.match(r.verdict,/outside the recorded state/);});
test("addressZip parsing + region table covers 50 states + DC",()=>{
 assert.deepEqual(addressZip("100 Main, Austin, tx 78701-1234"),{state:"TX",zip:"78701-1234"});
 assert.equal(addressZip("100 Main, Austin, TX"),null);
 assert.equal(addressZip("100 Main, Austin, ZZ 00000"),null);
 assert.equal(addressZip(null),null);
 assert.equal(Object.keys(ZIP_REGION).length,51);});
test("window configurable; invalid falls back; empty safe",()=>{
 assert.equal(zipMismatchReport(db,"2026-12-26",{days:2}).flagged,0);
 assert.equal(zipMismatchReport(db,"2026-12-26",{days:"abc"}).days,30);
 assert.equal(zipMismatchReport(db,"2026-12-26",{days:90}).flagged,2);
 assert.equal(zipMismatchReport({},"2026-12-26").flagged,0);
 assert.match(zipMismatchReport({entities:[db.entities[2]]},"2026-12-26").verdict,/No start/);});
