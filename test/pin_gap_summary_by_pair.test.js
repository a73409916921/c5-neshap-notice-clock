import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByPair} from "../src/pin_gap_summary.js";
const db={entities:[
 {id:"1",name:"FiledNoAir",meta:{state:"TX",startDate:"2027-01-02",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"2",name:"PlannedAir",meta:{state:"OK",startDate:"2027-01-03",owner:"sam",airSampleId:"AIR-1"}},
 {id:"3",name:"PlannedNoAir",meta:{state:"TX",startDate:"2026-12-30",owner:"jo"}},
]};
test("by-pair: co-missing pairs ranked filed then starts, air pairs last",()=>{
 const r=pinGapSummaryByPair(db,"2026-12-27",{limit:210});
 assert.equal(r.pairCount,210);
 assert.equal(r.pairs[0].starts,3);assert.equal(r.pairs[0].filed,1);
 const airBond=r.pairs.find(p=>p.pins.join("+")==="air+bond");
 assert.equal(airBond.starts,2);assert.equal(airBond.filed,1);
 assert.ok(r.pairs.indexOf(airBond)>r.pairs.findIndex(p=>p.pins.join("+")==="bond+clearance"));});
test("by-pair: share, owners/states, earliest, worst, and limit",()=>{
 const r=pinGapSummaryByPair(db,"2026-12-27");
 assert.equal(r.pairs.length,25);assert.equal(r.limit,25);
 const bc=r.pairs.find(p=>p.pins.join("+")==="bond+clearance");
 assert.equal(bc.shareOfFlaggedPct,100);
 assert.equal(bc.owners,2);assert.equal(bc.states,2);
 assert.equal(bc.earliestInDays,3);assert.equal(bc.worst.missingCount,21);
 assert.match(r.verdict,/together first/);
 assert.equal(pinGapSummaryByPair(db,"2026-12-27",{limit:9999}).limit,210);});
test("by-pair: clean portfolio has no pairs",()=>{
 const r=pinGapSummaryByPair({entities:[]},"2026-12-27");
 assert.deepEqual(r.pairs,[]);assert.equal(r.pairCount,0);
 assert.match(r.verdict,/no pair queue/);});
