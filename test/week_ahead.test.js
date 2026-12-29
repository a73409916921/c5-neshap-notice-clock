import test from "node:test";import assert from "node:assert/strict";
import {weekAheadReport} from "../src/week_ahead.js";
test("starts window + unfiled risk",()=>{
 const db={entities:[
  {id:"1",name:"Soon Unfiled",meta:{state:"WA",startDate:"2026-12-28"}},
  {id:"2",name:"Soon Filed",meta:{state:"OR",startDate:"2026-12-27",noticeDate:"2026-12-10"}},
  {id:"3",name:"Later",meta:{state:"CA",startDate:"2027-02-01"}}]};
 const r=weekAheadReport(db,"2026-12-24");
 assert.equal(r.starts.length,2);assert.equal(r.unfiledCount,1);
 assert.equal(r.starts[0].name,"Soon Filed");assert.match(r.verdict,/first risk Soon Unfiled/);});
test("empty window",()=>{
 assert.match(weekAheadReport({entities:[]},"2026-12-24").verdict,/No starts/);});
