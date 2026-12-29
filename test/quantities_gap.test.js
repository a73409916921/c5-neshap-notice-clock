import test from "node:test";import assert from "node:assert/strict";
import {quantitiesGapReport} from "../src/quantities_gap.js";
test("unconfirmed flagged, done ok",()=>{
 const db={entities:[
  {id:"1",name:"Open",meta:{state:"WA",startDate:"2027-01-05",noticeDate:"2026-12-20"},checklist:{}},
  {id:"2",name:"Done",meta:{state:"OR",startDate:"2027-01-03"},checklist:{quantities:true}}]};
 const r=quantitiesGapReport(db,"2026-12-24");
 assert.equal(r.flagged,1);assert.equal(r.filed,1);
 assert.match(r.verdict,/not confirmed/);});
test("clean verdict",()=>{
 assert.match(quantitiesGapReport({entities:[]},"2026-12-24").verdict,/confirmed/);});
