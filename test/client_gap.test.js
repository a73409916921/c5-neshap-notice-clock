import test from "node:test";import assert from "node:assert/strict";
import {clientGapReport} from "../src/client_gap.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"Filed No Client",meta:{state:"WA",noticeDate:"2026-12-15",startDate:"2026-12-29"},checklist:{}},
 {id:"2",name:"Both Set",meta:{state:"OR",startDate:"2026-12-28",client:"Acme",customer:"Acme"},checklist:{}},
 {id:"3",name:"Client Only",meta:{state:"CA",startDate:"2026-12-20",client:"Riverside USD"},checklist:{}},
 {id:"4",name:"Customer Only",meta:{state:"TX",startDate:"2027-01-10",customer:"Northgate"},checklist:{}},
 {id:"5",name:"Far Future",meta:{state:"TX",startDate:"2027-03-01"},checklist:{}},
 {id:"6",name:"Bad Date",meta:{state:"TX",startDate:"2026-02-30"},checklist:{}},
 {id:"7",name:"Blank Strings",meta:{state:"MA",startDate:"2026-12-27",client:"  ",customer:""},checklist:{}}]};
test("missing/split flagged worst-first; both-set/far/bad excluded",()=>{
 const r=clientGapReport(db,"2026-12-26");
 assert.equal(r.flagged,4);assert.equal(r.missing,2);assert.equal(r.splitField,2);assert.equal(r.filedMissing,1);
 assert.equal(r.rows[0].name,"Client Only");assert.equal(r.rows[0].urgency,"overdue");
 assert.deepEqual(r.rows[0].blankIn,["integrations"]);
 assert.equal(r.rows[1].name,"Blank Strings");assert.equal(r.rows[1].issue,"missing");
 assert.equal(r.rows[2].name,"Filed No Client");assert.match(r.rows[2].warning,/already|Notice filed/);
 assert.equal(r.rows[3].name,"Customer Only");assert.deepEqual(r.rows[3].blankIn,["export.csv"]);
 assert.match(r.verdict,/client gaps/);});
test("window configurable; invalid falls back to 30",()=>{
 assert.equal(clientGapReport(db,"2026-12-26",{days:7}).flagged,3);
 assert.equal(clientGapReport(db,"2026-12-26",{days:"abc"}).days,30);});
test("clean verdict when both fields set; empty db safe",()=>{
 const r=clientGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/client and customer recorded/);
 assert.equal(clientGapReport({},"2026-12-26").flagged,0);});
