import test from "node:test";import assert from "node:assert/strict";
import {crewUtilizationReport} from "../src/crew_utilization.js";
const db={entities:[
 {id:"1",name:"A",meta:{crew:"Crew 1",startDate:"2027-01-04",durationDays:5}},
 {id:"2",name:"B",meta:{crew:"Crew 1",startDate:"2027-01-06",durationDays:5}},
 {id:"3",name:"C",meta:{crew:"Crew 2",startDate:"2027-01-04",durationDays:14}},
 {id:"4",name:"D",meta:{startDate:"2027-01-05"}},
 {id:"5",name:"E",meta:{crew:"Crew 1",startDate:"2027-02-30"}}]};
test("overlap union, gaps, unassigned/invalid counted",()=>{
 const r=crewUtilizationReport(db,"2027-01-04",{days:14});
 const c1=r.crews.find(c=>c.crew==="Crew 1");
 assert.equal(c1.busyDays,7); // Jan 4-10 union, overlap not double-counted
 assert.equal(c1.idleDays,7);assert.equal(c1.utilizationPct,50);
 assert.deepEqual(c1.largestGap,{from:"2027-01-11",to:"2027-01-17",days:7});
 assert.equal(r.crews[0].crew,"Crew 1"); // lowest utilization first
 assert.equal(r.unassignedJobs,1);assert.equal(r.invalidJobs,1);
 assert.match(r.verdict,/idle/);});
test("fully booked + window clipping + empty roster",()=>{
 const r=crewUtilizationReport({entities:[
  {id:"1",name:"A",meta:{crew:"C1",startDate:"2027-01-01",durationDays:30}}]},
  "2027-01-04",{days:7});
 assert.equal(r.crews[0].utilizationPct,100);assert.equal(r.crews[0].gaps.length,0);
 assert.match(r.verdict,/fully booked/);
 assert.match(crewUtilizationReport({entities:[]},"2027-01-04").verdict,/No crew-assigned/);});
