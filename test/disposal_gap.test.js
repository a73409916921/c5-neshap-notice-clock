import test from "node:test";import assert from "node:assert/strict";
import {disposalGapReport} from "../src/disposal_gap.js";
const db={entities:[
 {id:"1",name:"Soon No Disposal",meta:{state:"WA",startDate:"2026-12-30",owner:"Sam"},checklist:{disposal:false}},
 {id:"2",name:"Arranged",meta:{state:"OR",startDate:"2026-12-28"},checklist:{disposal:true}},
 {id:"3",name:"Filed Unarranged",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"},checklist:{}},
 {id:"4",name:"Overdue",meta:{state:"CA",startDate:"2026-12-20"},checklist:{disposal:false}},
 {id:"5",name:"Far",meta:{state:"CA",startDate:"2027-03-01"},checklist:{disposal:false}}]};
test("unarranged flagged worst-first, arranged/far excluded",()=>{
 const r=disposalGapReport(db,"2026-12-25");
 assert.equal(r.flagged,3);
 assert.equal(r.rows[0].name,"Overdue");assert.equal(r.rows[0].urgency,"overdue");
 assert.equal(r.rows[1].urgency,"critical");assert.equal(r.critical,2);
 assert.match(r.verdict,/no disposal arranged/);});
test("filed-but-unarranged counted with verify warning",()=>{
 const r=disposalGapReport(db,"2026-12-25");
 assert.equal(r.filedButUnarranged,1);
 assert.match(r.rows[2].warning,/verify transporter/);});
test("window widens; invalid days falls back to 30; bad dates ignored",()=>{
 assert.equal(disposalGapReport(db,"2026-12-25",{days:90}).flagged,4);
 assert.equal(disposalGapReport(db,"2026-12-25",{days:"abc"}).days,30);
 assert.equal(disposalGapReport({entities:[{id:"x",name:"Bad",meta:{startDate:"2027-02-30"},checklist:{}}]},"2026-12-25").flagged,0);});
test("clean verdict",()=>{
 const r=disposalGapReport({entities:[{id:"1",name:"Ok",meta:{startDate:"2026-12-28"},checklist:{disposal:true}}]},"2026-12-25");
 assert.equal(r.flagged,0);assert.match(r.verdict,/has disposal arranged/);});
