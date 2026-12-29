import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByUrgency} from "../src/pin_gap_summary.js";
const db={entities:[
 {id:"1",name:"Overdue",meta:{state:"TX",startDate:"2026-12-23",owner:"sam"}},
 {id:"2",name:"Soon",meta:{state:"TX",startDate:"2027-01-03",owner:"jo"}},
 {id:"3",name:"FiledSoon",meta:{state:"OK",startDate:"2027-01-02",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"4",name:"Later",meta:{state:"OK",startDate:"2027-01-20",owner:"sam"}},
]};
test("by-urgency: fixed triage order, overdue first, empty buckets omitted",()=>{
 const r=pinGapSummaryByUrgency(db,"2026-12-27");
 assert.deepEqual(r.buckets.map(b=>b.bucket),["overdue","due-0-7d","due-15d-plus"]);
 assert.equal(r.buckets[0].starts,1);
 assert.equal(r.buckets[0].totalMissingPins,21);
 assert.equal(r.buckets[0].earliestInDays,-4);
 assert.equal(r.buckets[0].worst.name,"Overdue");});
test("by-urgency: bucket totals, filed, owners/states, top pins",()=>{
 const r=pinGapSummaryByUrgency(db,"2026-12-27");
 const b=r.buckets.find(x=>x.bucket==="due-0-7d");
 assert.equal(b.starts,2);assert.equal(b.filed,1);
 assert.equal(b.totalMissingPins,42);assert.equal(b.avgMissingPerStart,21);
 assert.equal(b.owners,1);assert.equal(b.states,2);
 assert.equal(b.topPins.length,5);assert.equal(b.topPins[0].count,2);
 assert.equal(r.totalMissingPins,84);assert.equal(r.flagged,4);
 assert.match(r.verdict,/overdue/);});
test("by-urgency: clean portfolio has no urgency queue",()=>{
 const r=pinGapSummaryByUrgency({entities:[]},"2026-12-27");
 assert.deepEqual(r.buckets,[]);assert.match(r.verdict,/no urgency queue/);});
