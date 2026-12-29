import test from "node:test";import assert from "node:assert/strict";
import {evidenceGapReport} from "../src/evidence_gap.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Ticked No Record",meta:{state:"CO",startDate:"2026-12-29"},checklist:{survey:true},records:[]},
 {id:"2",name:"Survey Record",meta:{state:"TX",startDate:"2026-12-28",noticeDate:"2026-12-15"},checklist:{survey:true,notice:true},records:[{title:"Survey report",note:"420 sq ft"},{title:"Notice confirmation",note:"filed"}]},
 {id:"3",name:"Filed No Evidence",meta:{state:"WA",startDate:"2026-12-20",noticeDate:"2026-12-01"},checklist:{survey:true},records:[{title:"Invoice",note:"deposit"}]},
 {id:"4",name:"Not Claimed",meta:{state:"OR",startDate:"2026-12-27"},checklist:{},records:[]},
 {id:"5",name:"Far Future",meta:{state:"TX",startDate:"2027-03-01"},checklist:{survey:true},records:[]},
 {id:"6",name:"Bad Date",meta:{state:"TX",startDate:"2026-02-30"},checklist:{survey:true},records:[]}]};
test("claimed-but-unrecorded flagged worst-first; evidenced/unclaimed/far/bad excluded",()=>{
 const r=evidenceGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.survey,2);assert.equal(r.notice,1);assert.equal(r.both,1);
 assert.equal(r.rows[0].name,"Filed No Evidence");assert.equal(r.rows[0].urgency,"overdue");
 assert.deepEqual(r.rows[0].missing,["survey","notice"]);assert.equal(r.rows[0].recordCount,1);
 assert.equal(r.rows[1].name,"Ticked No Record");assert.deepEqual(r.rows[1].missing,["survey"]);
 assert.match(r.verdict,/no evidence record/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(evidenceGapReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(evidenceGapReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict when evidenced; empty db safe",()=>{
 const r=evidenceGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/supporting record/);
 assert.equal(evidenceGapReport({},"2026-12-26").flagged,0);});
test("quantities/workplan/disposal ticks without records flagged; evidenced excluded",()=>{
 const d={entities:[
  {id:"a",name:"All Ticked No Records",meta:{state:"TX",startDate:"2026-12-30"},checklist:{quantities:true,workplan:true,disposal:true},records:[{title:"Invoice",note:"deposit"}]},
  {id:"b",name:"All Evidenced",meta:{state:"TX",startDate:"2026-12-29"},checklist:{quantities:true,workplan:true,disposal:true},records:[{title:"Quantities takeoff",note:"420 sq ft"},{title:"Work plan",note:"containment, negative air"},{title:"Disposal manifest",note:"landfill"}]},
  {id:"c",name:"Partial",meta:{state:"WA",startDate:"2026-12-28"},checklist:{quantities:true,disposal:true},records:[{title:"Survey",note:"310 linear ft pipe"}]}]};
 const r=evidenceGapReport(d,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.quantities,1);assert.equal(r.workplan,1);assert.equal(r.disposal,2);
 assert.equal(r.rows[0].name,"Partial");assert.deepEqual(r.rows[0].missing,["disposal"]);
 assert.deepEqual(r.rows[1].missing,["quantities","workplan","disposal"]);
 assert.match(r.verdict,/quantities/);assert.match(r.rows[1].warning,/disposal/);});
test("unticked quantities/workplan/disposal not flagged",()=>{
 const r=evidenceGapReport({entities:[{id:"x",name:"None Ticked",meta:{state:"TX",startDate:"2026-12-27"},checklist:{},records:[]}]},"2026-12-26");
 assert.equal(r.flagged,0);assert.equal(r.quantities,0);assert.equal(r.workplan,0);assert.equal(r.disposal,0);});
test("survey+notice both still counted when other items also missing",()=>{
 const r=evidenceGapReport({entities:[{id:"y",name:"Everything Missing",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-12-10"},checklist:{survey:true,quantities:true},records:[]}]},"2026-12-26");
 assert.equal(r.both,1);assert.deepEqual(r.rows[0].missing,["survey","notice","quantities"]);});
