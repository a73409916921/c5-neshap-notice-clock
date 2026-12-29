import test from "node:test";import assert from "node:assert/strict";
import {recordDateMismatchReport} from "../src/record_date_mismatch.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Survey Mismatch",meta:{state:"CO",startDate:"2026-12-29",surveyDate:"2026-12-15"},checklist:{survey:true},records:[{title:"Survey report",date:"2026-11-01"}]},
 {id:"2",name:"Matching",meta:{state:"TX",startDate:"2026-12-28",surveyDate:"2026-12-01",noticeDate:"2026-12-15"},checklist:{},records:[{title:"Survey",date:"2026-11-20"},{title:"Survey addendum",date:"2026-12-01"},{title:"Notice confirmation",date:"2026-12-15"}]},
 {id:"3",name:"Notice Mismatch Overdue",meta:{state:"WA",startDate:"2026-12-20",noticeDate:"2026-12-01",surveyDate:"2026-11-10"},checklist:{},records:[{title:"Notice filing receipt",date:"2026-12-08"},{title:"Consultant survey",date:"2026-11-25"}]},
 {id:"4",name:"Far Future",meta:{state:"OR",startDate:"2027-03-01",surveyDate:"2027-02-01"},checklist:{},records:[{title:"Survey",date:"2027-01-01"}]},
 {id:"5",name:"Undated Or Absent",meta:{state:"TX",startDate:"2026-12-27",surveyDate:"2026-12-10",noticeDate:"2026-12-16"},checklist:{},records:[{title:"Survey report"},{title:"Invoice",date:"2026-12-01"}]},
 {id:"6",name:"Bad Dates",meta:{state:"TX",startDate:"2026-12-27",surveyDate:"2026-02-30"},checklist:{},records:[{title:"Survey",date:"not-a-date"}]}]};
test("survey/notice record-date mismatches flagged worst-first; match/undated/far/bad excluded",()=>{
 const r=recordDateMismatchReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.survey,2);assert.equal(r.notice,1);assert.equal(r.both,1);
 assert.equal(r.rows[0].name,"Notice Mismatch Overdue");assert.equal(r.rows[0].urgency,"overdue");
 assert.equal(r.rows[0].maxAbsDeltaDays,15);
 assert.equal(r.rows[1].issues[0].deltaDays,-44);
 assert.match(r.rows[1].warning,/packet agrees/);assert.match(r.verdict,/disagrees/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(recordDateMismatchReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(recordDateMismatchReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict; empty db safe",()=>{
 const r=recordDateMismatchReport({entities:[db.entities[1],db.entities[4]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/matching its claimed date/);
 assert.equal(recordDateMismatchReport({},"2026-12-26").flagged,0);});
