import test from "node:test";import assert from "node:assert/strict";
import {surveyPinGapReport} from "../src/survey_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoRef",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",surveyRef:"SV-123"}},
 {id:"3",name:"FiledNoRef",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing ref, filed first",()=>{
 const r=surveyPinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoRef");
 assert.match(r.verdict,/survey reference/);});
test("clean verdict",()=>{
 const r=surveyPinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its survey/);});
test("blank ref still flags",()=>{
 const r=surveyPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",surveyRef:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
