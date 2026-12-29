import test from "node:test";import assert from "node:assert/strict";
import {feeForecast} from "../src/fee_forecast.js";
const db={entities:[
 {id:"a",name:"WA job",meta:{state:"WA",sqft:500,linearFt:0,startDate:"2027-01-20"}},
 {id:"b",name:"Filed job",meta:{state:"WA",sqft:500,startDate:"2027-01-20",noticeDate:"2026-12-20"}},
 {id:"c",name:"No date",meta:{state:"OR",sqft:500}},
 {id:"d",name:"Overdue job",meta:{state:"OR",sqft:500,linearFt:0,startDate:"2026-12-28"}}]};
test("only unfiled dated projects, grouped totals",()=>{
 const r=feeForecast(db,"2026-12-24");
 assert.equal(r.count,2);
 assert.equal(r.knownTotal,r.rows.reduce((s,x)=>s+(x.fee||0),0));
 assert.ok(Object.keys(r.byMonth).length>=1);
 assert.ok(r.byState.WA>0||r.unknownCount>0);
});
test("overdue deadline flagged, sorted by deadline",()=>{
 const r=feeForecast(db,"2026-12-24");
 assert.equal(r.rows[0].id,"d");assert.equal(r.rows[0].overdue,true);
 assert.equal(r.overdueCount,1);
});
test("empty portfolio is zero with honest note",()=>{
 const r=feeForecast({entities:[]},"2026-12-24");
 assert.equal(r.count,0);assert.equal(r.knownTotal,0);
 assert.match(r.note,/verify current fee schedules/);
});
