import test from "node:test";import assert from "node:assert/strict";
import {surveyAgeReport} from "../src/survey_age.js";
test("missing + stale flagged, fresh ok",()=>{
 const db={entities:[
  {id:"1",name:"No Survey",meta:{startDate:"2027-01-10"}},
  {id:"2",name:"Old Survey",meta:{startDate:"2027-01-12",surveyDate:"2025-01-01"}},
  {id:"3",name:"Fresh",meta:{startDate:"2027-01-15",surveyDate:"2026-12-01"}}]};
 const r=surveyAgeReport(db,"2026-12-24");
 assert.equal(r.flagged,2);assert.equal(r.missing,1);
 assert.equal(r.rows[0].name,"No Survey");assert.match(r.verdict,/re-survey/);});
test("clean verdict + custom window",()=>{
 const db={entities:[{id:"1",name:"F",meta:{startDate:"2027-01-15",surveyDate:"2026-06-01"}}]};
 assert.match(surveyAgeReport(db,"2026-12-24").verdict,/current survey/);
 assert.equal(surveyAgeReport(db,"2026-12-24",{maxAgeDays:90}).flagged,1);});
