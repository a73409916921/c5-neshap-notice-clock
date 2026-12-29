import test from "node:test";import assert from "node:assert/strict";
import {filingBatchReport} from "../src/filing_batch.js";
const db={entities:[
 {id:"1",name:"TX Late",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"TX Future",meta:{state:"TX",startDate:"2027-03-01"}},
 {id:"3",name:"WA Future",meta:{state:"WA",startDate:"2027-03-01"}},
 {id:"4",name:"Filed",meta:{state:"TX",startDate:"2027-01-05",noticeDate:"2026-12-01"}}]};
test("grouped by jurisdiction, overdue batch first, filed excluded",()=>{
 const r=filingBatchReport(db,"2026-12-24");
 assert.equal(r.totalUnfiled,3);assert.equal(r.batches.length,2);
 assert.equal(r.batches[0].state,"TX");assert.equal(r.batches[0].count,2);
 assert.ok(r.overdueTotal>=1);assert.match(r.verdict,/Clear TX first/);});
test("empty queue verdict",()=>{
 const r=filingBatchReport({},"2026-12-24");
 assert.equal(r.totalUnfiled,0);assert.match(r.verdict,/queue clear/);});
