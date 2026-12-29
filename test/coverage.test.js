import test from "node:test";import assert from "node:assert/strict";
import {coverageReport} from "../src/coverage.js";
const db={entities:[
 {id:"1",name:"WA Job",meta:{state:"WA",startDate:"2027-01-15"}},
 {id:"2",name:"NY Job",meta:{state:"NY",startDate:"2027-01-20"}},
 {id:"3",name:"Past",meta:{state:"WA",startDate:"2026-01-01"}}],
 credentials:[{id:"c1",name:"Sam",state:"WA",expires:"2027-02-01",owner:"Ops"}]};
test("thin WA, uncovered NY, past excluded",()=>{
 const r=coverageReport(db,"2026-12-24");
 assert.equal(r.projects.length,2);assert.equal(r.uncovered,1);assert.equal(r.thin,1);
 assert.match(r.verdict,/no valid credential/);
});
test("covered verdict",()=>{
 const r=coverageReport({entities:[db.entities[0]],
  credentials:[{id:"c",name:"Sam",state:"WA",expires:"2028-01-01"}]},"2026-12-24");
 assert.equal(r.projects[0].status,"covered");assert.match(r.verdict,/coverage at start/);
});
test("expired credential does not cover",()=>{
 const r=coverageReport({entities:[db.entities[0]],
  credentials:[{id:"c",name:"Sam",state:"WA",expires:"2027-01-01"}]},"2026-12-24");
 assert.equal(r.projects[0].status,"uncovered");
});
