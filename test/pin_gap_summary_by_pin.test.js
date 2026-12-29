import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByPin} from "../src/pin_gap_summary.js";
const db={entities:[
 {id:"1",name:"FiledNoAir",meta:{state:"TX",startDate:"2027-01-02",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"2",name:"PlannedAir",meta:{state:"OK",startDate:"2027-01-03",owner:"sam",airSampleId:"AIR-1"}},
 {id:"3",name:"PlannedNoAir",meta:{state:"TX",startDate:"2026-12-30",owner:"jo"}},
]};
test("by-pin: all 21 pins listed, filed-heavy pins rank first",()=>{
 const r=pinGapSummaryByPin(db,"2026-12-27");
 assert.equal(r.pins.length,21);
 assert.equal(r.pins[0].filed,1);
 assert.ok(r.pins.every(p=>p.starts>=2));
 const air=r.pins.find(p=>p.pin==="air");
 assert.equal(air.starts,2);assert.equal(air.filed,1);
 assert.equal(r.pins[r.pins.length-1].pin,"air");});
test("by-pin: share, owners/states, earliest and worst per pin",()=>{
 const r=pinGapSummaryByPin(db,"2026-12-27");
 const bond=r.pins.find(p=>p.pin==="bond");
 assert.equal(bond.starts,3);assert.equal(bond.shareOfFlaggedPct,100);
 assert.equal(bond.owners,2);assert.equal(bond.states,2);
 assert.equal(bond.earliestInDays,3);
 assert.equal(bond.worst.missingCount,21);
 const air=r.pins.find(p=>p.pin==="air");
 assert.equal(air.shareOfFlaggedPct,66.7);
 assert.match(r.verdict,/fix .* first/);});
test("by-pin: clean portfolio keeps zero-gap pins, no pin queue",()=>{
 const r=pinGapSummaryByPin({entities:[]},"2026-12-27");
 assert.equal(r.pins.length,21);
 assert.ok(r.pins.every(p=>p.starts===0&&p.shareOfFlaggedPct===0&&p.worst===null));
 assert.match(r.verdict,/no pin queue/);});
