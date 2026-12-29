import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryByWeek} from "../src/pin_gap_summary.js";
const db={entities:[
 {id:"1",name:"Alpha",meta:{state:"TX",startDate:"2027-01-05",owner:"sam"}},
 {id:"2",name:"Beta",meta:{state:"tx",startDate:"2027-01-10",owner:"jo"}},
 {id:"3",name:"Filed",meta:{state:"OK",startDate:"2027-01-11",owner:"jo",noticeDate:"2026-12-20"}},
 {id:"4",name:"Overdue",meta:{state:"TX",startDate:"2026-12-23",owner:"sam"}},
]};
test("by-week: chronological Monday buckets, overdue week first",()=>{
 const r=pinGapSummaryByWeek(db,"2026-12-27");
 assert.deepEqual(r.weeks.map(w=>w.week),
  ["2026-12-21","2027-01-04","2027-01-11"]);
 assert.equal(r.weeks[0].starts,1);
 assert.equal(r.weeks[0].totalMissingPins,21);
 assert.equal(r.weeks[0].worst.name,"Overdue");});
test("by-week: same-week totals, filed, owners/states, top pins",()=>{
 const r=pinGapSummaryByWeek(db,"2026-12-27");
 const w=r.weeks.find(x=>x.week==="2027-01-04");
 assert.equal(w.starts,2);assert.equal(w.totalMissingPins,42);
 assert.equal(w.avgMissingPerStart,21);
 assert.equal(w.owners,2);assert.equal(w.states,1);
 assert.equal(w.topPins.length,5);assert.equal(w.topPins[0].count,2);
 const next=r.weeks.find(x=>x.week==="2027-01-11");
 assert.equal(next.filed,1);assert.equal(r.totalMissingPins,84);
 assert.equal(r.flagged,4);});
test("by-week: clean portfolio has no week queue",()=>{
 const r=pinGapSummaryByWeek({entities:[]},"2026-12-27");
 assert.deepEqual(r.weeks,[]);assert.match(r.verdict,/no week queue/);});
