import test from "node:test";import assert from "node:assert/strict";
import {startKindReport} from "../src/start_kind.js";
test("grouped by kind filed split",()=>{
 const r=startKindReport({entities:[
  {name:"A",meta:{startDate:"2027-01-04",kind:"demolition",noticeDate:"2026-12-20"}},
  {name:"B",meta:{startDate:"2027-01-05",kind:"renovation"}},
  {name:"C",meta:{startDate:"2027-01-06"}}]},"2026-12-24");
 assert.equal(r.total,3);assert.equal(r.unfiled,2);
 assert.ok(r.rows.some(x=>x.kind==="missing"));});
test("empty",()=>{assert.match(startKindReport({entities:[]},"2026-12-24").verdict,/No upcoming/);});
