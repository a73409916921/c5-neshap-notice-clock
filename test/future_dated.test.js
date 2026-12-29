import test from "node:test";import assert from "node:assert/strict";
import {futureDatedReport} from "../src/future_dated.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Future Notice",meta:{state:"CO",startDate:"2026-12-29",noticeDate:"2026-12-28"},checklist:{notice:true},records:[]},
 {id:"2",name:"Filed Yesterday",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-25",surveyDate:"2026-12-01"},checklist:{},records:[{title:"Survey",date:"2026-12-01"}]},
 {id:"3",name:"Future Survey And Record",meta:{state:"WA",startDate:"2026-12-20",surveyDate:"2027-01-05"},checklist:{},records:[{title:"Manifest",date:"2027-01-02"},{title:"Old",date:"2026-12-01"}]},
 {id:"4",name:"Far Future Start",meta:{state:"OR",startDate:"2027-03-01",noticeDate:"2027-02-01"},checklist:{},records:[]},
 {id:"5",name:"Bad Dates",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-02-30"},checklist:{},records:[{title:"X",date:"not-a-date"}]},
 {id:"6",name:"Today Is Not Future",meta:{state:"TX",startDate:"2026-12-27",noticeDate:"2026-12-26"},checklist:{},records:[]}]};
test("future notice/survey/record flagged worst-first; past/today/far/bad excluded",()=>{
 const r=futureDatedReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.notice,1);assert.equal(r.survey,1);assert.equal(r.record,1);
 assert.equal(r.rows[0].name,"Future Survey And Record");assert.equal(r.rows[0].urgency,"overdue");
 assert.deepEqual(r.rows[0].kinds,["survey","record"]);assert.equal(r.rows[0].maxDaysAhead,10);
 assert.equal(r.rows[1].name,"Future Notice");assert.equal(r.rows[1].claims[0].daysAhead,2);
 assert.match(r.rows[1].warning,/not done yet/);assert.match(r.verdict,/future-dated/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(futureDatedReport(db,"2026-12-26",{days:2}).flagged,1);
 assert.equal(futureDatedReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict; empty db safe",()=>{
 const r=futureDatedReport({entities:[db.entities[1],db.entities[5]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/No start/);
 assert.equal(futureDatedReport({},"2026-12-26").flagged,0);});
