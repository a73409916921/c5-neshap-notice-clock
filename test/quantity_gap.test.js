import test from "node:test";import assert from "node:assert/strict";
import {quantityGapReport} from "../src/quantity_gap.js";
test("missing quantity flagged, recorded ok",()=>{
 const db={entities:[
  {id:"1",name:"No Qty",meta:{state:"WA",startDate:"2027-01-05"}},
  {id:"2",name:"Has Qty",meta:{state:"OR",startDate:"2027-01-03",sqft:200}},
  {id:"3",name:"Lin Qty",meta:{state:"CA",startDate:"2027-01-04",linearFt:300}}]};
 const r=quantityGapReport(db,"2026-12-24");
 assert.equal(r.flagged,1);assert.equal(r.rows[0].name,"No Qty");
 assert.match(r.verdict,/blocked/);});
test("clean verdict",()=>{
 assert.match(quantityGapReport({entities:[]},"2026-12-24").verdict,/has a quantity/);});
test("canonical sqft/linearFt recorded; 0+0 still a gap (regression: sqFt/linFt field-name bug flagged every real job)",()=>{
 const db={entities:[
  {id:"1",name:"Seed Shape",meta:{state:"WA",startDate:"2027-01-05",sqft:420,linearFt:0}},
  {id:"2",name:"Zero Zero",meta:{state:"OR",startDate:"2027-01-03",sqft:0,linearFt:0}},
  {id:"3",name:"Legacy Alias",meta:{state:"CA",startDate:"2027-01-04",sqFt:150}}]};
 const r=quantityGapReport(db,"2026-12-24");
 assert.equal(r.flagged,1);assert.equal(r.rows[0].name,"Zero Zero");});
