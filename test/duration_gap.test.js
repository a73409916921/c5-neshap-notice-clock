import test from "node:test";import assert from "node:assert/strict";
import {durationGapReport} from "../src/duration_gap.js";
// today 2026-12-25
const db={entities:[
 {id:"1",name:"Filed Crewed No Dur",meta:{state:"WA",owner:"Sam",crew:"Alpha",noticeDate:"2026-12-15",startDate:"2026-12-29"},checklist:{}},
 {id:"2",name:"Has Duration",meta:{state:"OR",startDate:"2026-12-28",durationDays:10},checklist:{}},
 {id:"3",name:"Overdue Zero",meta:{state:"CA",startDate:"2026-12-20",durationDays:0},checklist:{}},
 {id:"4",name:"Far Future",meta:{state:"TX",startDate:"2027-03-01"},checklist:{}},
 {id:"5",name:"Bad Date",meta:{state:"TX",startDate:"2026-02-30"},checklist:{}},
 {id:"6",name:"String Duration",meta:{state:"TX",startDate:"2027-01-10",durationDays:"abc"},checklist:{}}]};
test("missing/invalid duration flagged worst-first; valid/far/bad excluded",()=>{
 const r=durationGapReport(db,"2026-12-25");
 assert.equal(r.flagged,3);assert.equal(r.critical,2);assert.equal(r.filedAndCrewed,1);
 assert.equal(r.rows[0].name,"Overdue Zero");assert.equal(r.rows[0].urgency,"overdue");
 assert.equal(r.rows[1].name,"Filed Crewed No Dur");assert.equal(r.rows[1].assumedDays,1);
 assert.match(r.rows[1].warning,/assumed free after 1 day/);
 assert.equal(r.rows[2].name,"String Duration");
 assert.match(r.verdict,/no duration recorded/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(durationGapReport(db,"2026-12-25",{days:7}).flagged,2);
 assert.equal(durationGapReport(db,"2026-12-25",{days:"abc"}).days,30);});
test("clean verdict when all durations set; empty db safe",()=>{
 const r=durationGapReport({entities:[db.entities[1]]},"2026-12-25");
 assert.equal(r.flagged,0);assert.match(r.verdict,/has a duration recorded/);
 assert.equal(durationGapReport({},"2026-12-25").flagged,0);});
