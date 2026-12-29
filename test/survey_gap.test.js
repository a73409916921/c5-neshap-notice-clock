import test from "node:test";import assert from "node:assert/strict";
import {surveyGapReport} from "../src/survey_gap.js";
test("unsurveyed flagged, done ok",()=>{
 const db={entities:[
  {id:"1",name:"No Survey",meta:{state:"WA",startDate:"2027-01-05",noticeDate:"2026-12-20"},checklist:{}},
  {id:"2",name:"Done",meta:{state:"OR",startDate:"2027-01-03"},checklist:{survey:true}}]};
 const r=surveyGapReport(db,"2026-12-24");
 assert.equal(r.flagged,1);assert.equal(r.filed,1);
 assert.match(r.verdict,/survey not done/);});
test("clean verdict",()=>{
 assert.match(surveyGapReport({entities:[]},"2026-12-24").verdict,/survey done/);});
