import test from "node:test";import assert from "node:assert/strict";
import {riskReport} from "../src/risk.js";
const full={survey:true,notice:true,permit:true,crew:true,manifest:true,closeout:true};
test("worst first, capped 100",()=>{const db={entities:[
 {id:"ok",name:"Ready",meta:{state:"TX",startDate:"2027-03-01",noticeDate:"2026-12-20",sqft:200},checklist:full},
 {id:"bad",name:"Blocked",meta:{state:"TX",startDate:"2026-12-20",sqft:200},checklist:{}}]};
 const r=riskReport(db,"2026-12-24");assert.equal(r.rows[0].id,"bad");assert.ok(r.rows[0].score<=100);
 assert.equal(r.rows[0].band,"critical");assert.ok(r.rows[0].reasons.length>0);});
test("counts sum to rows",()=>{const r=riskReport({entities:[{id:"a",name:"A",meta:{state:"TX"},checklist:{}}]},"2026-12-24");
 assert.equal(Object.values(r.counts).reduce((x,y)=>x+y,0),1);});
test("empty safe",()=>assert.deepEqual(riskReport({},"2026-12-24").rows,[]));
