import test from "node:test";import assert from "node:assert/strict";
import {noticeCheckGapReport} from "../src/notice_check_gap.js";
test("unchecked flagged, checked ok",()=>{
 const db={entities:[
  {id:"1",name:"Open",meta:{state:"WA",startDate:"2027-01-05",noticeDate:"2026-12-20"},checklist:{}},
  {id:"2",name:"Done",meta:{state:"OR",startDate:"2027-01-03"},checklist:{notice:true}}]};
 const r=noticeCheckGapReport(db,"2026-12-24");
 assert.equal(r.flagged,1);assert.equal(r.filed,1);
 assert.match(r.verdict,/unchecked/);});
test("clean verdict",()=>{
 assert.match(noticeCheckGapReport({entities:[]},"2026-12-24").verdict,/checked/);});
