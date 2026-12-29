import test from "node:test";import assert from "node:assert/strict";
import {crewConflictReport} from "../src/crew_conflict.js";
test("overlap detected, back-to-back ok",()=>{
 const db={entities:[
  {id:"1",name:"Job A",meta:{crew:"Crew 1",startDate:"2027-01-04",durationDays:5}},
  {id:"2",name:"Job B",meta:{crew:"Crew 1",startDate:"2027-01-06",durationDays:3}},
  {id:"3",name:"Job C",meta:{crew:"Crew 1",startDate:"2027-01-09",durationDays:2}},
  {id:"4",name:"Job D",meta:{startDate:"2027-01-05"}}]};
 const r=crewConflictReport(db,"2026-12-24");
 assert.equal(r.conflictCount,1);
 assert.equal(r.conflicts[0].overlapStart,"2027-01-06");
 assert.equal(r.unassignedJobs,1);assert.match(r.verdict,/double-booking/);});
test("clean roster verdict",()=>{
 const r=crewConflictReport({entities:[
  {id:"1",name:"A",meta:{crew:"C1",startDate:"2027-01-04",durationDays:2}},
  {id:"2",name:"B",meta:{crew:"C2",startDate:"2027-01-04",durationDays:2}}]},"2026-12-24");
 assert.match(r.verdict,/No crew/);});
