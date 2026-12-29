import test from "node:test";import assert from "node:assert/strict";
import {startCrewReport} from "../src/start_crew.js";
test("grouped by crew filed split",()=>{
 const r=startCrewReport({entities:[
  {name:"A",meta:{startDate:"2027-01-04",crew:"Alpha",noticeDate:"2026-12-20"}},
  {name:"B",meta:{startDate:"2027-01-05",crew:"Alpha"}},
  {name:"C",meta:{startDate:"2027-01-06"}}]},"2026-12-24");
 assert.equal(r.total,3);assert.equal(r.unfiled,2);
 assert.equal(r.rows[0].crew,"Alpha");});
test("empty",()=>{assert.match(startCrewReport({entities:[]},"2026-12-24").verdict,/No upcoming/);});
