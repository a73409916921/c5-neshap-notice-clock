import test from "node:test";import assert from "node:assert/strict";
import {undatedEvidenceReport} from "../src/undated_evidence.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Undated Survey And Notice",meta:{state:"CO",startDate:"2026-12-29",noticeDate:"2026-12-10"},checklist:{survey:true},
  records:[{title:"Asbestos survey report"},{title:"Notice confirmation",date:"2026-02-30"}]},
 {id:"2",name:"Dated Clears",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"},checklist:{survey:true,disposal:true},
  records:[{title:"Survey"},{title:"Survey addendum",date:"2026-12-01"},{title:"Disposal manifest",date:"2026-12-15"}]},
 {id:"3",name:"No Record Is Evidence Gap Not Undated",meta:{state:"WA",startDate:"2026-12-27"},checklist:{survey:true,workplan:true},records:[]},
 {id:"4",name:"Far Future",meta:{state:"OR",startDate:"2027-03-01"},checklist:{quantities:true},
  records:[{title:"Quantities sheet"}]},
 {id:"5",name:"Unclaimed Undated Ignored",meta:{state:"TX",startDate:"2026-12-27"},checklist:{},
  records:[{title:"Survey"},{title:"Work plan"}]},
 {id:"6",name:"Overdue Undated Disposal",meta:{state:"TX",startDate:"2026-12-20"},checklist:{disposal:true},
  records:[{title:"Waste manifest",note:"landfill copy"}]}]};
test("undated-only support flagged worst-first; dated/no-record/unclaimed/far excluded",()=>{
 const r=undatedEvidenceReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.survey,1);assert.equal(r.notice,1);assert.equal(r.disposal,1);
 assert.equal(r.rows[0].name,"Overdue Undated Disposal");assert.equal(r.rows[0].urgency,"overdue");
 assert.deepEqual(r.rows[1].undated,["survey","notice"]);
 assert.match(r.rows[1].warning,/no real date/);assert.match(r.verdict,/undated/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(undatedEvidenceReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(undatedEvidenceReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict; empty db safe",()=>{
 const r=undatedEvidenceReport({entities:[db.entities[1],db.entities[2],db.entities[4]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/dated supporting record/);
 assert.equal(undatedEvidenceReport({},"2026-12-26").flagged,0);});
