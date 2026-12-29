import test from "node:test";import assert from "node:assert/strict";
import {sharedEvidenceReport} from "../src/shared_evidence.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Alpha Renovation",meta:{state:"TX",startDate:"2026-12-29",noticeDate:"2026-12-10"},
  records:[{title:"Survey Report — Building A",date:"2026-12-01"},
           {title:"Disposal manifest 441",date:"2026-12-20"},
           {title:"Disposal manifest 441",date:"2026-12-20"}]},
 {id:"2",name:"Beta Demolition",meta:{state:"WA",startDate:"2027-01-10"},
  records:[{title:"survey report building a",date:"2026-12-01"}]},
 {id:"3",name:"Clean Job",meta:{state:"CO",startDate:"2026-12-27"},
  records:[{title:"Survey Report — Building C",date:"2026-12-01"},
           {title:"Survey",date:"2026-12-01"},
           {title:"Work plan rev 2",date:"not-a-date"}]},
 {id:"4",name:"Far Future Twin",meta:{state:"OR",startDate:"2027-03-01"},
  records:[{title:"Survey Report — Building A",date:"2026-12-01"}]},
 {id:"5",name:"Overdue Dupe",meta:{state:"TX",startDate:"2026-12-20"},
  records:[{title:"Notice confirmation TX-9",date:"2026-12-05"},
           {title:"Notice confirmation TX-9",date:"2026-12-05"},
           {title:"Notice confirmation TX-9",date:"2026-12-05"}]}]};
test("shared across projects + duplicate within flagged; clean/generic/undated excluded",()=>{
 const r=sharedEvidenceReport(db,"2026-12-26");
 // Alpha (shared+dupe), Beta (shared), Overdue Dupe (dupe). Far Future out of window.
 assert.equal(r.flagged,3);assert.equal(r.shared,2);assert.equal(r.duplicateWithin,2);
 assert.equal(r.records,3);
 assert.equal(r.rows[0].name,"Overdue Dupe");assert.equal(r.rows[0].urgency,"overdue");
 assert.equal(r.rows[0].issues[0].copies,3);
 const alpha=r.rows.find(x=>x.name==="Alpha Renovation");
 assert.equal(alpha.shared,true);assert.equal(alpha.duplicateWithin,true);
 const sharedIssue=alpha.issues.find(i=>i.kind==="shared-across-projects");
 // alsoOn includes the out-of-window holder too — attachment is wrong regardless.
 assert.deepEqual(sharedIssue.alsoOn.sort(),["Beta Demolition","Far Future Twin"]);
 assert.match(alpha.warning,/another job's paper/);
 assert.match(r.verdict,/shared\/duplicated evidence/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(sharedEvidenceReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(sharedEvidenceReport(db,"2026-12-26",{days:"abc"}).days,30);
 assert.equal(sharedEvidenceReport(db,"2026-12-26",{days:90}).flagged,4);});
test("clean verdict; empty db safe",()=>{
 const r=sharedEvidenceReport({entities:[db.entities[2]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/No start/);
 assert.equal(sharedEvidenceReport({},"2026-12-26").flagged,0);});
