import test from "node:test";import assert from "node:assert/strict";
import {earliestStartReport} from "../src/earliest_start.js";
const db={entities:[
 {id:"late",name:"Late TX",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"filed",name:"Filed TX",meta:{state:"TX",startDate:"2027-01-05",noticeDate:"2026-12-01"}},
 {id:"ok",name:"Future TX",meta:{state:"TX",startDate:"2027-03-01"}},
 {id:"nostart",name:"No Start",meta:{state:"TX"}}]};
test("missed deadline forces day-for-day slip; filed/on-time keep start",()=>{
 const r=earliestStartReport(db,"2026-12-24");
 assert.equal(r.rows.length,3);
 const late=r.rows.find(x=>x.id==="late");
 assert.equal(late.band,"must-slip");assert.ok(late.slipDays>0);
 assert.equal(r.rows[0].id,"late"); // worst first
 assert.equal(r.totalSlipDays,late.slipDays);
 assert.equal(r.slipping.length,1);
 const filed=r.rows.find(x=>x.id==="filed");
 assert.equal(filed.band,"filed");assert.equal(filed.earliestStart,"2027-01-05");
 assert.equal(r.rows.find(x=>x.id==="ok").slipDays,0);
 assert.match(r.verdict,/must slip/);assert.match(r.note,/not legal advice/);});
test("before deadline no slip; empty safe",()=>{
 const r=earliestStartReport(db,"2026-12-01");
 assert.equal(r.counts["must-slip"],0);assert.equal(r.totalSlipDays,0);
 assert.deepEqual(earliestStartReport({},"2026-12-24").rows,[]);});
