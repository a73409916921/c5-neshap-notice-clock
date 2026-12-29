import test from "node:test";import assert from "node:assert/strict";
import {recordSequenceGapReport} from "../src/record_sequence_gap.js";
// today 2026-12-26; meta dates in order everywhere except where noted
const db={entities:[
 {id:"1",name:"Survey Record Late",meta:{state:"CO",startDate:"2026-12-29",noticeDate:"2026-12-10",surveyDate:"2026-12-01"},checklist:{notice:true,survey:true},
  records:[{title:"Asbestos survey report",note:"",date:"2026-12-15"}]},
 {id:"2",name:"In Order",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20",surveyDate:"2026-12-01"},checklist:{},
  records:[{title:"Survey",note:"",date:"2026-12-01"},{title:"Notice confirmation",note:"",date:"2026-12-20"}]},
 {id:"3",name:"Notice Record After Start",meta:{state:"WA",startDate:"2026-12-20",noticeDate:"2026-12-05",surveyDate:"2026-12-01"},checklist:{},
  records:[{title:"Notice filing receipt",note:"",date:"2026-12-23"}]},
 {id:"4",name:"Far Future Start",meta:{state:"OR",startDate:"2027-03-01",noticeDate:"2027-01-01",surveyDate:"2026-12-01"},checklist:{},
  records:[{title:"Survey",note:"",date:"2027-02-01"}]},
 {id:"5",name:"Same Day Ok",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-12-16",surveyDate:"2026-12-10"},checklist:{},
  records:[{title:"Survey",note:"",date:"2026-12-16"},{title:"Notice filed",note:"",date:"2026-12-27"}]},
 {id:"6",name:"Bad Record Date",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-12-16"},checklist:{},
  records:[{title:"Survey",note:"",date:"2026-02-30"},{title:"Notice",note:"",date:"not-a-date"}]},
 {id:"7",name:"No Notice Date",meta:{state:"TX",startDate:"2026-12-27"},checklist:{},
  records:[{title:"Survey",note:"",date:"2026-12-20"}]},
 {id:"8",name:"Unrelated Record",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-12-16"},checklist:{},
  records:[{title:"Crew roster",note:"",date:"2026-12-28"}]}]};
test("survey-record-after-notice and notice-record-after-start flagged worst-first; in-order/same-day/far/bad/unrelated excluded",()=>{
 const r=recordSequenceGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.surveyRecordAfterNotice,1);assert.equal(r.noticeRecordAfterStart,1);
 assert.equal(r.rows[0].name,"Notice Record After Start");assert.equal(r.rows[0].urgency,"overdue");
 assert.deepEqual(r.rows[0].kinds,["notice-record-after-start"]);
 assert.equal(r.rows[0].maxGapDays,3);
 assert.equal(r.rows[1].name,"Survey Record Late");assert.equal(r.rows[1].issues[0].gapDays,5);
 assert.match(r.rows[1].warning,/revised notice/);assert.match(r.verdict,/contradict/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(recordSequenceGapReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(recordSequenceGapReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict; empty db safe",()=>{
 const r=recordSequenceGapReport({entities:[db.entities[1],db.entities[4],db.entities[6]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/No start/);
 assert.equal(recordSequenceGapReport({},"2026-12-26").flagged,0);});
