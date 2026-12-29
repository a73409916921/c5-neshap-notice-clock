import test from "node:test";import assert from "node:assert/strict";
import {startMonthReport} from "../src/start_month.js";
test("grouped by month",()=>{
 const db={entities:[
  {id:"1",name:"A",meta:{startDate:"2027-01-05",noticeDate:"2026-12-20"}},
  {id:"2",name:"B",meta:{startDate:"2027-01-20"}},
  {id:"3",name:"C",meta:{startDate:"2027-02-02"}}]};
 const r=startMonthReport(db,"2026-12-24");
 assert.equal(r.total,3);assert.equal(r.unfiled,2);
 assert.equal(r.rows[0].month,"2027-01");assert.equal(r.rows[0].total,2);});
test("empty",()=>{
 assert.match(startMonthReport({entities:[]},"2026-12-24").verdict,/No upcoming/);});
