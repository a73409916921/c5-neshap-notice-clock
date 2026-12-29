import test from "node:test";import assert from "node:assert/strict";
import {startWeekdayReport} from "../src/start_weekday.js";
test("grouped Mon..Sun filed split",()=>{
 const r=startWeekdayReport({entities:[
  {name:"A",meta:{startDate:"2027-01-04",noticeDate:"2026-12-20"}},
  {name:"B",meta:{startDate:"2027-01-04"}},
  {name:"C",meta:{startDate:"2026-12-01"}}]},"2026-12-24");
 assert.equal(r.total,2);assert.equal(r.unfiled,1);
 assert.equal(r.rows[0].day,"Mon");assert.equal(r.rows[0].total,2);});
test("empty",()=>{assert.match(startWeekdayReport({entities:[]},"2026-12-24").verdict,/No upcoming/);});
