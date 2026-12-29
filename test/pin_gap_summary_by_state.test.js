import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByState} from "../src/pin_gap_summary.js";
const db={entities:[
 {id:"1",name:"Alpha",meta:{state:"TX",startDate:"2027-01-05",owner:"sam"}},
 {id:"2",name:"Beta",meta:{state:"tx",startDate:"2027-01-06",owner:"jo"}},
 {id:"3",name:"Filed",meta:{state:"OK",startDate:"2027-01-10",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"4",name:"Orphan",meta:{startDate:"2027-01-07"}},
]};
test("by-state: filed state first, case-folded totals and worst start",()=>{
 const r=pinGapSummaryByState(db,"2026-12-27");
 assert.equal(r.states[0].state,"OK");assert.equal(r.states[0].filed,1);
 assert.equal(r.states[0].totalMissingPins,21);
 const tx=r.states.find(s=>s.state==="TX");
 assert.equal(tx.starts,2);assert.equal(tx.totalMissingPins,42);
 assert.equal(tx.avgMissingPerStart,21);assert.equal(tx.owners,2);
 assert.equal(tx.worst.name,"Alpha");assert.equal(tx.topPins.length,5);
 assert.equal(tx.topPins[0].count,2);});
test("by-state: stateless starts are bucketed, never dropped",()=>{
 const r=pinGapSummaryByState(db,"2026-12-27");
 const none=r.states.find(s=>s.state==="(no state)");
 assert.ok(none);assert.equal(none.starts,1);assert.equal(none.owners,0);
 assert.equal(r.totalMissingPins,84);assert.equal(r.flagged,4);});
test("by-state: clean portfolio has no state queue",()=>{
 const r=pinGapSummaryByState({entities:[]},"2026-12-27");
 assert.deepEqual(r.states,[]);assert.match(r.verdict,/no state queue/);});
