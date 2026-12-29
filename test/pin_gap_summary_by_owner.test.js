import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByOwner} from "../src/pin_gap_summary.js";
const db={entities:[
 {id:"1",name:"Alpha",meta:{state:"TX",startDate:"2027-01-05",owner:"sam"}},
 {id:"2",name:"Beta",meta:{state:"TX",startDate:"2027-01-06",owner:"sam"}},
 {id:"3",name:"Filed",meta:{state:"TX",startDate:"2027-01-10",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"4",name:"Orphan",meta:{state:"TX",startDate:"2027-01-07"}},
]};
test("by-owner: filed owner first, totals and worst start per owner",()=>{
 const r=pinGapSummaryByOwner(db,"2026-12-27");
 assert.equal(r.owners[0].owner,"jo");assert.equal(r.owners[0].filed,1);
 assert.equal(r.owners[0].totalMissingPins,21);
 const sam=r.owners.find(o=>o.owner==="sam");
 assert.equal(sam.starts,2);assert.equal(sam.totalMissingPins,42);
 assert.equal(sam.avgMissingPerStart,21);assert.equal(sam.worst.name,"Alpha");
 assert.equal(sam.topPins.length,5);assert.equal(sam.topPins[0].count,2);});
test("by-owner: unowned starts are bucketed, never dropped",()=>{
 const r=pinGapSummaryByOwner(db,"2026-12-27");
 const un=r.owners.find(o=>o.owner==="(unowned)");
 assert.ok(un);assert.equal(un.starts,1);
 assert.equal(r.totalMissingPins,84);assert.equal(r.flagged,4);});
test("by-owner: clean portfolio has no owner queue",()=>{
 const r=pinGapSummaryByOwner({entities:[]},"2026-12-27");
 assert.deepEqual(r.owners,[]);assert.match(r.verdict,/no owner queue/);});
