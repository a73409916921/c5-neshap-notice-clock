import test from "node:test";import assert from "node:assert/strict";
import {crewGapReport} from "../src/crew_gap.js";
test("crewless upcoming starts named worst-first with urgency",()=>{
 const db={entities:[
  {id:"1",name:"SoonNoCrew",meta:{state:"WA",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
  {id:"2",name:"OverdueNoCrew",meta:{state:"OR",startDate:"2027-01-02"}},
  {id:"3",name:"Crewed",meta:{state:"WA",startDate:"2027-01-05",crew:"Alpha"}},
  {id:"4",name:"FarNoCrew",meta:{state:"WA",startDate:"2027-02-01"}}]};
 const r=crewGapReport(db,"2027-01-04",{days:14});
 assert.equal(r.flagged,2);assert.equal(r.critical,1);
 assert.equal(r.rows[0].name,"OverdueNoCrew");assert.equal(r.rows[0].urgency,"overdue");
 assert.equal(r.rows[0].noticeFiled,false);assert.match(r.verdict,/assign first: OverdueNoCrew/);});
test("clean verdict and window respected",()=>{
 const db={entities:[{id:"1",name:"Crewed",meta:{startDate:"2027-01-05",crew:"Alpha"}}]};
 assert.match(crewGapReport(db,"2027-01-04").verdict,/has a crew assigned/);});
