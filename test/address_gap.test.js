import test from "node:test";import assert from "node:assert/strict";
import {addressGapReport} from "../src/address_gap.js";
test("addressless flagged, addressed ok",()=>{
 const db={entities:[
  {id:"1",name:"No Addr",meta:{state:"WA",startDate:"2027-01-05",noticeDate:"2026-12-20"}},
  {id:"2",name:"Has Addr",meta:{state:"OR",startDate:"2027-01-03",address:"1 Main St"}},
  {id:"3",name:"Blank",meta:{state:"CA",startDate:"2027-01-04",address:"  "}}]};
 const r=addressGapReport(db,"2026-12-24");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"Blank");assert.match(r.verdict,/no site address/);});
test("clean verdict",()=>{
 assert.match(addressGapReport({entities:[]},"2026-12-24").verdict,/has a site address/);});
