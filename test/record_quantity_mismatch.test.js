import test from "node:test";import assert from "node:assert/strict";
import {recordQuantityMismatchReport} from "../src/record_quantity_mismatch.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Survey Bigger",meta:{state:"TX",startDate:"2026-12-29",noticeDate:"2026-12-10",sqft:420,linearFt:0},
  records:[{title:"Survey report",note:"620 sq ft floor tile mastic"}]},
 {id:"2",name:"Exact Match",meta:{state:"WA",startDate:"2027-01-10",sqft:420,linearFt:310},
  records:[{title:"Survey",note:"420 sq ft, 310 linear ft pipe"}]},
 {id:"3",name:"Unrecorded Linear",meta:{state:"CO",startDate:"2026-12-20",sqft:90},
  records:[{title:"Survey",note:"Pipe insulation 180 lin ft"}]},
 {id:"4",name:"Far Future",meta:{state:"OR",startDate:"2027-03-01",sqft:100},
  records:[{title:"Survey",note:"900 square feet"}]},
 {id:"5",name:"Small Drift",meta:{state:"TX",startDate:"2026-12-27",sqft:1000,cuft:40},
  records:[{title:"Quantities",note:"1,050 sq ft and 40 cubic feet"}]},
 {id:"6",name:"No Quantities Mentioned",meta:{state:"TX",startDate:"2026-12-27",sqft:100},
  records:[{title:"Crew roster",note:"4 workers, 2 trucks"}]},
 {id:"7",name:"Duplicate Mention",meta:{state:"TX",startDate:"2026-12-28",sqft:100},
  records:[{title:"Survey",note:"200 sq ft"},{title:"Survey",note:"200 sq ft again"}]}]};
test("mismatch/unrecorded flagged, revision-scale marked; exact/far/no-mention excluded, dupes deduped",()=>{
 const r=recordQuantityMismatchReport(db,"2026-12-26");
 assert.equal(r.flagged,4);assert.equal(r.sqft,3);assert.equal(r.linearFt,1);assert.equal(r.cuft,0);
 assert.equal(r.revisionScale,3);
 assert.equal(r.rows[0].name,"Unrecorded Linear");assert.equal(r.rows[0].urgency,"overdue");
 assert.equal(r.rows[0].issues[0].kind,"quantity-unrecorded");assert.equal(r.rows[0].issues[0].pct,null);
 const bigger=r.rows.find(x=>x.name==="Survey Bigger");
 assert.equal(bigger.issues[0].pct,48);assert.equal(bigger.revisionScale,true);
 assert.equal(bigger.noticeFiled,true);assert.match(bigger.warning,/revised notice/);
 const drift=r.rows.find(x=>x.name==="Small Drift");
 assert.equal(drift.issues.length,1);assert.equal(drift.issues[0].pct,5);
 assert.equal(drift.revisionScale,false);
 assert.equal(r.rows.find(x=>x.name==="Duplicate Mention").issues.length,1);
 assert.match(r.verdict,/disagree/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(recordQuantityMismatchReport(db,"2026-12-26",{days:2}).flagged,3);
 assert.equal(recordQuantityMismatchReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict; empty db safe",()=>{
 const r=recordQuantityMismatchReport({entities:[db.entities[1],db.entities[5]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/No start/);
 assert.equal(recordQuantityMismatchReport({},"2026-12-26").flagged,0);});
