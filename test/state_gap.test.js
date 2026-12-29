import test from "node:test";import assert from "node:assert/strict";
import {stateGapReport} from "../src/state_gap.js";
test("missing + unpacked state flagged, packed ok",()=>{
 const db={entities:[
  {id:"1",name:"No State",meta:{startDate:"2027-01-05"}},
  {id:"2",name:"Packed",meta:{state:"WA",startDate:"2027-01-03"}},
  {id:"3",name:"Bogus",meta:{state:"ZZ",startDate:"2027-01-04"}}]};
 const r=stateGapReport(db,"2026-12-24");
 assert.equal(r.flagged,2);assert.equal(r.rows[0].name,"Bogus");
 assert.match(r.rows[0].issue,/federal fallback/);});
test("clean verdict",()=>{
 assert.match(stateGapReport({entities:[]},"2026-12-24").verdict,/maps to a rule pack/);});
