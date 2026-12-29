import test from "node:test";import assert from "node:assert/strict";
import {ownerGapReport} from "../src/owner_gap.js";
test("unowned upcoming flagged worst-first",()=>{
 const db={entities:[
  {id:"1",name:"Later Unowned",meta:{state:"WA",startDate:"2027-01-20"}},
  {id:"2",name:"Soon Unowned",meta:{state:"OR",startDate:"2026-12-28"}},
  {id:"3",name:"Owned",meta:{state:"CA",startDate:"2026-12-27",owner:"Sam"}}]};
 const r=ownerGapReport(db,"2026-12-24");
 assert.equal(r.flagged,2);assert.equal(r.rows[0].name,"Soon Unowned");
 assert.match(r.verdict,/assign before/);});
test("clean verdict",()=>{
 assert.match(ownerGapReport({entities:[]},"2026-12-24").verdict,/has an owner/);});
