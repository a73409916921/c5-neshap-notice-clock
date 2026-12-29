import test from "node:test";import assert from "node:assert/strict";
import {sequenceGapReport} from "../src/sequence_gap.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Notice Before Survey",meta:{state:"CO",startDate:"2026-12-29",noticeDate:"2026-12-10",surveyDate:"2026-12-15"},checklist:{notice:true,survey:true},records:[]},
 {id:"2",name:"In Order",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20",surveyDate:"2026-12-01"},checklist:{},records:[]},
 {id:"3",name:"Survey After Start",meta:{state:"WA",startDate:"2026-12-20",noticeDate:"2026-12-05",surveyDate:"2026-12-23"},checklist:{},records:[]},
 {id:"4",name:"Far Future Start",meta:{state:"OR",startDate:"2027-03-01",noticeDate:"2027-01-01",surveyDate:"2027-02-01"},checklist:{},records:[]},
 {id:"5",name:"Same Day Ok",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-12-16",surveyDate:"2026-12-16"},checklist:{},records:[]},
 {id:"6",name:"Bad Dates",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-02-30",surveyDate:"not-a-date"},checklist:{},records:[]},
 {id:"7",name:"No Survey Date",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-12-16"},checklist:{},records:[]}]};
test("notice-before-survey and survey-after-start flagged worst-first; in-order/same-day/far/bad excluded",()=>{
 const r=sequenceGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.noticeBeforeSurvey,2);assert.equal(r.surveyAfterStart,1);
 assert.equal(r.rows[0].name,"Survey After Start");assert.equal(r.rows[0].urgency,"overdue");
 assert.deepEqual(r.rows[0].kinds,["notice-before-survey","survey-after-start"]);
 assert.equal(r.rows[0].maxGapDays,18);
 assert.equal(r.rows[1].name,"Notice Before Survey");assert.equal(r.rows[1].issues[0].gapDays,5);
 assert.match(r.rows[1].warning,/revised notice/);assert.match(r.verdict,/inverted/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(sequenceGapReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(sequenceGapReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict; empty db safe",()=>{
 const r=sequenceGapReport({entities:[db.entities[1],db.entities[4],db.entities[6]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/No start/);
 assert.equal(sequenceGapReport({},"2026-12-26").flagged,0);});
