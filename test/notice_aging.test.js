import test from "node:test";import assert from "node:assert/strict";
import {noticeAgingReport} from "../src/notice_aging.js";
test("stale bucket + verdict",()=>{
 const db={entities:[
  {id:"1",name:"Old Job",meta:{state:"WA",startDate:"2026-11-01"}},
  {id:"2",name:"Fresh Job",meta:{state:"WA",startDate:"2027-03-01"}},
  {id:"3",name:"Filed Job",meta:{state:"WA",startDate:"2026-11-01",noticeDate:"2026-10-15"}}]};
 const r=noticeAgingReport(db,"2026-12-24");
 assert.equal(r.buckets.stale30plus,1);assert.equal(r.buckets.fresh,1);
 assert.equal(r.stale[0].name,"Old Job");assert.match(r.verdict,/stale/);});
test("clean portfolio verdict",()=>{
 const r=noticeAgingReport({entities:[{id:"1",name:"F",meta:{state:"WA",startDate:"2027-03-01"}}]},"2026-12-24");
 assert.match(r.verdict,/No overdue/);});
