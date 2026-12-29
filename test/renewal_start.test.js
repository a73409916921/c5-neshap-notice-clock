import test from "node:test";import assert from "node:assert/strict";
import {renewalStartReport} from "../src/renewal_start.js";
const db={credentials:[
  {id:"c1",name:"A",type:"worker",expires:"2027-01-10",owner:"Sam"},   // 17d out: start-overdue at 30d lead
  {id:"c2",name:"B",type:"worker",expires:"2026-12-20"},               // expired
  {id:"c3",name:"C",type:"worker",expires:"2027-06-01",owner:"Sam"}],  // ok
 permits:[{id:"p1",name:"WA license",expires:"2027-02-01"},            // startBy 2027-01-02: start-soon (<=14d)
          {id:"p2",name:"Bad date",expires:"soon"}]};                  // skipped
test("bands by start-by, not expiry; sorted; bad dates skipped",()=>{
 const r=renewalStartReport(db,"2026-12-24",{leadDays:30,windowDays:14});
 assert.equal(r.rows.length,4);
 assert.deepEqual(r.counts,{expired:1,"start-overdue":1,"start-soon":1,ok:1});
 const a=r.rows.find(x=>x.id==="c1");
 assert.equal(a.startBy,"2026-12-11");assert.equal(a.band,"start-overdue");
 assert.equal(a.daysToExpiry,17);assert.equal(a.owner,"Sam");
 assert.equal(r.rows[0].id,"c2"); // earliest startBy first
 assert.equal(r.urgent.length,2);
 assert.match(r.verdict,/past their start-by/);assert.match(r.note,/hypothesis/);
});
test("shorter lead time clears start-overdue; clamps applied",()=>{
 const r=renewalStartReport(db,"2026-12-24",{leadDays:7,windowDays:14});
 assert.equal(r.counts["start-overdue"],0);
 assert.equal(r.rows.find(x=>x.id==="c1").band,"start-soon"); // startBy 2027-01-03
 const c=renewalStartReport(db,"2026-12-24",{leadDays:9999,windowDays:-5});
 assert.equal(c.leadDays,365);assert.equal(c.windowDays,0);
});
test("empty db verdict",()=>{
 const r=renewalStartReport({},"2026-12-24");
 assert.equal(r.rows.length,0);assert.match(r.verdict,/All renewals have slack/);
});
