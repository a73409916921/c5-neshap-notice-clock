import test from "node:test";import assert from "node:assert/strict";
import {noticeGapReport} from "../src/notice_gap.js";
test("unfiled flagged worst-first, filed ok",()=>{
 const db={entities:[
  {id:"1",name:"Soon",meta:{state:"WA",startDate:"2027-01-05"}},
  {id:"2",name:"Filed",meta:{state:"OR",startDate:"2027-01-03",noticeDate:"2026-12-20"}},
  {id:"3",name:"Late",meta:{state:"CA",startDate:"2026-12-20",crew:"A"}}]};
 const r=noticeGapReport(db,"2026-12-24");
 assert.equal(r.flagged,2);assert.equal(r.overdue,1);
 assert.equal(r.rows[0].name,"Late");assert.match(r.verdict,/unfiled/);});
test("clean verdict",()=>{
 assert.match(noticeGapReport({entities:[]},"2026-12-24").verdict,/filed notice/);});
