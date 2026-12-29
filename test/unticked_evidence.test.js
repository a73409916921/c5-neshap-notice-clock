import test from "node:test";import assert from "node:assert/strict";
import {untickedEvidenceReport} from "../src/unticked_evidence.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Survey Record Unticked",meta:{state:"CO",startDate:"2026-12-29"},checklist:{},records:[{title:"Survey report",note:"consultant"}]},
 {id:"2",name:"Ticked And Evidenced",meta:{state:"TX",startDate:"2026-12-28",noticeDate:"2026-12-15"},checklist:{survey:true,notice:true,quantities:true,workplan:true,disposal:true},records:[{title:"Survey report",note:"420 sq ft"},{title:"Notice confirmation",note:"filed"},{title:"Work plan",note:"containment"},{title:"Disposal manifest",note:"landfill"}]},
 {id:"3",name:"Notice Record No Date",meta:{state:"WA",startDate:"2026-12-20"},checklist:{survey:true},records:[{title:"Notice confirmation",note:"filed"}]},
 {id:"4",name:"No Records",meta:{state:"OR",startDate:"2026-12-27"},checklist:{},records:[]},
 {id:"5",name:"Far Future",meta:{state:"TX",startDate:"2027-03-01"},checklist:{},records:[{title:"Survey",note:""}]},
 {id:"6",name:"Bad Date",meta:{state:"TX",startDate:"2026-02-30"},checklist:{},records:[{title:"Survey",note:""}]}]};
test("evidenced-but-unticked flagged worst-first; ticked/none/far/bad excluded",()=>{
 const r=untickedEvidenceReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.survey,1);assert.equal(r.notice,1);
 assert.equal(r.rows[0].name,"Notice Record No Date");assert.equal(r.rows[0].urgency,"overdue");
 assert.deepEqual(r.rows[0].unticked,["notice"]);assert.match(r.rows[0].warning,/noticeDate/);
 assert.equal(r.rows[1].name,"Survey Record Unticked");assert.deepEqual(r.rows[1].unticked,["survey"]);
 assert.equal(r.rows[1].evidence.survey,"Survey report");
 assert.match(r.verdict,/unticked checklist/);});
test("all five items; noticeDate suppresses notice even if unticked",()=>{
 const d={entities:[
  {id:"a",name:"All Evidenced None Ticked",meta:{state:"TX",startDate:"2026-12-30"},checklist:{},records:[{title:"Survey",note:""},{title:"Notice filed",note:""},{title:"Quantities",note:"310 linear ft"},{title:"Work plan",note:"negative air"},{title:"Manifest",note:"waste"}]},
  {id:"b",name:"Filed Unticked",meta:{state:"TX",startDate:"2026-12-29",noticeDate:"2026-12-10"},checklist:{survey:true,quantities:true,workplan:true,disposal:true},records:[{title:"Notice confirmation",note:"filed"}]}]};
 const r=untickedEvidenceReport(d,"2026-12-26");
 assert.equal(r.flagged,1);assert.deepEqual(r.rows[0].unticked,["survey","notice","quantities","workplan","disposal"]);
 assert.equal(r.quantities,1);assert.equal(r.workplan,1);assert.equal(r.disposal,1);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(untickedEvidenceReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(untickedEvidenceReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict when ticked; empty db safe",()=>{
 const r=untickedEvidenceReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/ticked/);
 assert.equal(untickedEvidenceReport({},"2026-12-26").flagged,0);});
