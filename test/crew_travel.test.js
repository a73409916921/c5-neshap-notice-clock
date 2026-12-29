import test from "node:test";import assert from "node:assert/strict";
import {crewTravelReport} from "../src/crew_travel.js";
const db={entities:[
 {id:"1",name:"A",meta:{crew:"Crew 1",state:"WA",startDate:"2027-01-04",durationDays:3}}, // ends Jan 7
 {id:"2",name:"B",meta:{crew:"Crew 1",state:"OR",startDate:"2027-01-07",durationDays:2}}, // gap 0 cross-state
 {id:"3",name:"C",meta:{crew:"Crew 1",state:"OR",startDate:"2027-01-09",durationDays:1}}, // same-state gap 0, ok
 {id:"4",name:"D",meta:{crew:"Crew 2",state:"WA",startDate:"2027-01-04",durationDays:2}},
 {id:"5",name:"E",meta:{crew:"Crew 2",state:"ID",startDate:"2027-01-08",durationDays:1}}, // gap 2, ok
 {id:"6",name:"F",meta:{crew:"Crew 2",startDate:"2027-01-10"}}, // unknown state hop
 {id:"7",name:"G",meta:{startDate:"2027-01-05",state:"WA"}},
 {id:"8",name:"H",meta:{crew:"Crew 1",state:"WA",startDate:"2027-02-30"}}]};
test("cross-state gap 0 flagged impossible, ok hops pass, counters",()=>{
 const r=crewTravelReport(db,"2027-01-04");
 assert.equal(r.hops.length,2);assert.equal(r.flagged,1);
 assert.equal(r.hops[0].status,"impossible");assert.equal(r.hops[0].gapDays,0);
 assert.match(r.hops[0].action,/push B start/);
 assert.equal(r.hops[1].status,"ok");assert.equal(r.hops[1].gapDays,2);
 assert.equal(r.unknownStateHops,1);assert.equal(r.unassignedJobs,1);assert.equal(r.invalidJobs,1);
 assert.match(r.verdict,/worst: Crew 1 WA→OR/);});
test("travelDays knob, tight status, empty schedule",()=>{
 const r=crewTravelReport(db,"2027-01-04",{travelDays:3});
 assert.equal(r.flagged,2);assert.equal(r.hops[1].status,"tight");
 assert.match(crewTravelReport({entities:[]},"2027-01-04").verdict,/No cross-state/);
 assert.equal(crewTravelReport(db,"2027-01-04",{travelDays:"x"}).travelDays,1);});
