import test from "node:test";import assert from "node:assert/strict";
import {weekendStartReport} from "../src/weekend_start.js";
// 2026-12-25 Fri, 26 Sat, 27 Sun, 28 Mon; 2027-01-01 Fri (federal holiday).
const db={entities:[
 {id:"1",name:"Sat Job",meta:{state:"WA",startDate:"2026-12-26",owner:"Sam",crew:"A"}},
 {id:"2",name:"Mon Job",meta:{state:"OR",startDate:"2026-12-28"}},
 {id:"3",name:"New Year Job",meta:{state:"CA",startDate:"2027-01-01",noticeDate:"2026-12-18"}},
 {id:"4",name:"Past Sat",meta:{state:"CA",startDate:"2026-12-19"}},
 {id:"5",name:"Far Sat",meta:{state:"CA",startDate:"2027-02-06"}}]};
test("weekend + holiday starts flagged, weekday/past/far excluded",()=>{
 const r=weekendStartReport(db,"2026-12-25");
 assert.equal(r.flagged,2);
 assert.equal(r.rows[0].name,"Sat Job");assert.equal(r.rows[0].kind,"weekend");
 assert.equal(r.rows[0].day,"Saturday");assert.equal(r.rows[0].inDays,1);
 assert.equal(r.rows[1].kind,"holiday");assert.equal(r.rows[1].noticeFiled,true);
 assert.match(r.verdict,/weekend\/holiday/);});
test("window parameter widens",()=>{
 assert.equal(weekendStartReport(db,"2026-12-25",{days:60}).flagged,3);});
test("clean verdict + bad dates ignored",()=>{
 const r=weekendStartReport({entities:[{id:"x",name:"Bad",meta:{startDate:"2027-02-30"}}]},"2026-12-25");
 assert.equal(r.flagged,0);assert.match(r.verdict,/No weekend/);});
test("invalid days falls back to 30",()=>{
 assert.equal(weekendStartReport(db,"2026-12-25",{days:"abc"}).days,30);});
