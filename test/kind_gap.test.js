import test from "node:test";import assert from "node:assert/strict";
import {kindGapReport} from "../src/kind_gap.js";
test("missing + typo kind flagged, exact kinds ok, filed counted",()=>{
 const db={entities:[
  {id:"1",name:"No Kind",meta:{startDate:"2027-01-05"}},
  {id:"2",name:"Demo",meta:{kind:"demolition",startDate:"2027-01-03"}},
  {id:"3",name:"Reno",meta:{kind:"renovation",startDate:"2027-01-03"}},
  {id:"4",name:"Capitalized",meta:{kind:"Demolition",startDate:"2027-01-04",noticeDate:"2026-12-20"}},
  {id:"5",name:"Far",meta:{startDate:"2027-03-01"}}]};
 const r=kindGapReport(db,"2026-12-24");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"Capitalized");
 assert.match(r.rows[0].issue,/not recognized/);
 assert.match(r.rows[1].issue,/no kind recorded/);});
test("clean verdict",()=>{
 assert.match(kindGapReport({entities:[]},"2026-12-24").verdict,/recognized kind/);});
