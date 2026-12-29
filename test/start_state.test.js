import test from "node:test";import assert from "node:assert/strict";
import {startStateReport} from "../src/start_state.js";
test("grouped by state, filed split, soonest, busiest first",()=>{
 const r=startStateReport({entities:[
  {name:"A",meta:{state:"wa",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
  {name:"B",meta:{state:"WA",startDate:"2027-01-04"}},
  {name:"C",meta:{state:"OR",startDate:"2027-01-06"}},
  {name:"D",meta:{state:"WA",startDate:"2026-12-01"}}]},"2026-12-24");
 assert.equal(r.total,3);assert.equal(r.unfiled,2);assert.equal(r.states,2);
 assert.equal(r.rows[0].state,"WA");assert.equal(r.rows[0].total,2);
 assert.equal(r.rows[0].filed,1);assert.equal(r.rows[0].soonest,"2027-01-04");
 assert.match(r.verdict,/busiest WA/);});
test("missing state bucketed, not hidden",()=>{
 const r=startStateReport({entities:[{name:"A",meta:{startDate:"2027-01-04"}}]},"2026-12-24");
 assert.equal(r.missingState,1);assert.equal(r.rows[0].state,"??");});
test("empty",()=>{assert.match(startStateReport({entities:[]},"2026-12-24").verdict,/No upcoming/);});
