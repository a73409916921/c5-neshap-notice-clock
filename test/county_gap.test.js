import test from "node:test";import assert from "node:assert/strict";
import {countyGapReport,countyName} from "../src/county_gap.js";
// today 2026-12-26
const db={entities:[
 {id:"1",name:"No County",meta:{state:"AZ",startDate:"2026-12-29",
   address:"9 Pine Rd, Phoenix, AZ 85001",noticeDate:"2026-12-10"}},
 {id:"2",name:"Placeholder County",meta:{state:"WA",startDate:"2026-12-27",
   county:"TBD"}},
 {id:"3",name:"Clean County",meta:{state:"TX",startDate:"2026-12-27",
   county:"Dallas County"}},
 {id:"4",name:"Parish",meta:{state:"LA",startDate:"2026-12-27",
   county:"East Baton Rouge Parish"}},
 {id:"5",name:"Malformed County",meta:{state:"CO",startDate:"2026-12-28",
   county:"County 5"}},
 {id:"6",name:"Far Future",meta:{state:"ID",startDate:"2027-03-01"}},
 {id:"7",name:"Overdue No County",meta:{state:"WV",startDate:"2026-12-20"}}]};
test("missing/placeholder/malformed flagged; valid/far excluded",()=>{
 const r=countyGapReport(db,"2026-12-26");
 assert.equal(r.flagged,4);assert.equal(r.missing,2);
 assert.equal(r.placeholder,1);assert.equal(r.malformed,1);
 assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"Overdue No County");
 assert.equal(r.rows[0].urgency,"overdue");
 const nc=r.rows.find(x=>x.name==="No County");
 assert.equal(nc.kind,"missing");assert.equal(nc.noticeFiled,true);
 assert.match(nc.warning,/no county on record/);
 assert.match(r.verdict,/without a usable county/);});
test("countyName parsing",()=>{
 assert.deepEqual(countyName("Maricopa"),{kind:"valid",county:"Maricopa"});
 assert.deepEqual(countyName("Maricopa County"),{kind:"valid",county:"Maricopa"});
 assert.deepEqual(countyName("St. Louis"),{kind:"valid",county:"St. Louis"});
 assert.equal(countyName("County").kind,"malformed");
 assert.equal(countyName("5th").kind,"malformed");
 assert.equal(countyName("unknown").kind,"placeholder");
 assert.equal(countyName("N/A").kind,"placeholder");
 assert.equal(countyName(null).kind,"missing");
 assert.equal(countyName("  ").kind,"missing");});
test("window configurable; invalid falls back; empty safe",()=>{
 assert.equal(countyGapReport(db,"2026-12-26",{days:2}).flagged,3);
 assert.equal(countyGapReport(db,"2026-12-26",{days:"abc"}).days,30);
 assert.equal(countyGapReport(db,"2026-12-26",{days:90}).flagged,5);
 assert.equal(countyGapReport({},"2026-12-26").flagged,0);
 assert.match(countyGapReport({entities:[db.entities[2]]},"2026-12-26").verdict,/carries a county/);});
