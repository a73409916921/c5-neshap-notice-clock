import test from "node:test";import assert from "node:assert/strict";
import {confirmationGapReport} from "../src/confirmation_gap.js";
test("gap severity + verdict",()=>{
 const db={entities:[
  {id:"1",name:"Old Filed",meta:{state:"WA",noticeDate:"2026-12-10",startDate:"2027-01-05"}},
  {id:"2",name:"Confirmed",meta:{state:"WA",noticeDate:"2026-12-10",confirmationId:"WA-123"}},
  {id:"3",name:"Unfiled",meta:{state:"WA",startDate:"2027-02-01"}}]};
 const r=confirmationGapReport(db,"2026-12-24");
 assert.equal(r.gapCount,1);assert.equal(r.staleCount,1);
 assert.equal(r.gaps[0].severity,"stale");assert.match(r.verdict,/no confirmation/);});
test("clean verdict",()=>{
 const r=confirmationGapReport({entities:[
  {id:"1",name:"C",meta:{noticeDate:"2026-12-20",confirmationId:"X1"}}]},"2026-12-24");
 assert.match(r.verdict,/Every filed/);});
