import test from "node:test";import assert from "node:assert/strict";
import {startOwnerReport} from "../src/start_owner.js";
test("grouped by owner filed split",()=>{
 const r=startOwnerReport({entities:[
  {name:"A",meta:{startDate:"2027-01-04",owner:"Sam",noticeDate:"2026-12-20"}},
  {name:"B",meta:{startDate:"2027-01-05",owner:"Sam"}},
  {name:"C",meta:{startDate:"2027-01-06"}}]},"2026-12-24");
 assert.equal(r.total,3);assert.equal(r.unfiled,2);
 assert.equal(r.rows[0].owner,"Sam");});
test("empty",()=>{assert.match(startOwnerReport({entities:[]},"2026-12-24").verdict,/No upcoming/);});
