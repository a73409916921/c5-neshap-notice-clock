import test from "node:test";import assert from "node:assert/strict";
import {workplanGapReport} from "../src/workplan_gap.js";
// today 2026-12-25
const db={entities:[
 {id:"1",name:"Filed Crewed Soon",meta:{state:"WA",owner:"Sam",crew:"Alpha",noticeDate:"2026-12-15",startDate:"2026-12-29"},checklist:{workplan:false}},
 {id:"2",name:"Ready",meta:{state:"OR",startDate:"2026-12-28"},checklist:{workplan:true}},
 {id:"3",name:"Overdue Bare",meta:{state:"CA",startDate:"2026-12-20"},checklist:{}},
 {id:"4",name:"Far Future",meta:{state:"TX",startDate:"2027-03-01"},checklist:{workplan:false}},
 {id:"5",name:"Bad Date",meta:{state:"TX",startDate:"2026-02-30"},checklist:{workplan:false}},
 {id:"6",name:"Crewed Only",meta:{state:"TX",crew:"Bravo",startDate:"2027-01-10"},checklist:{workplan:false}}]};
test("overdue/soon flagged worst-first; ready/far/bad excluded",()=>{
 const r=workplanGapReport(db,"2026-12-25");
 assert.equal(r.flagged,3);assert.equal(r.critical,2);assert.equal(r.filedAndCrewed,1);
 assert.equal(r.rows[0].name,"Overdue Bare");assert.equal(r.rows[0].urgency,"overdue");
 assert.equal(r.rows[1].name,"Filed Crewed Soon");assert.equal(r.rows[1].urgency,"critical");
 assert.match(r.rows[1].warning,/before mobilization/);
 assert.equal(r.rows[2].name,"Crewed Only");assert.match(r.rows[2].warning,/not a method/);
 assert.match(r.verdict,/no work-practice plan/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(workplanGapReport(db,"2026-12-25",{days:7}).flagged,2);
 assert.equal(workplanGapReport(db,"2026-12-25",{days:"abc"}).days,30);});
test("clean verdict when all ready",()=>{
 const r=workplanGapReport({entities:[db.entities[1]]},"2026-12-25");
 assert.equal(r.flagged,0);assert.match(r.verdict,/Every start/);});
