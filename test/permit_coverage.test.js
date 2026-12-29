import test from "node:test";import assert from "node:assert/strict";
import {permitCoverageReport} from "../src/permit_coverage.js";
const db={entities:[
 {id:"1",name:"WA Job",meta:{state:"WA",startDate:"2027-01-15"}},
 {id:"2",name:"NY Job",meta:{state:"NY",startDate:"2027-01-20"}},
 {id:"3",name:"Past",meta:{state:"WA",startDate:"2026-01-01"}}],
 permits:[{id:"p1",name:"SAMPLE WA contractor license",agency:"WA L&I",expires:"2027-01-01"}]};
test("expired-before-start WA, no-matching NY, past excluded",()=>{
 const r=permitCoverageReport(db,"2026-12-24");
 assert.equal(r.projects.length,2);assert.equal(r.expiredBeforeStart,1);
 assert.equal(r.noMatchingPermit,1);assert.match(r.verdict,/renew before mobilizing/);
});
test("thin when only permit expires within 30d after start",()=>{
 const r=permitCoverageReport({entities:[db.entities[0]],
  permits:[{id:"p",name:"WA permit",expires:"2027-02-01"}]},"2026-12-24");
 assert.equal(r.projects[0].status,"thin");assert.equal(r.thin,1);
});
test("covered via explicit state field even if name lacks code",()=>{
 const r=permitCoverageReport({entities:[db.entities[0]],
  permits:[{id:"p",name:"Contractor license",state:"wa",expires:"2028-01-01"}]},"2026-12-24");
 assert.equal(r.projects[0].status,"covered");assert.match(r.verdict,/permit coverage at start/);
});
test("explicit state for another state does not match by name",()=>{
 const r=permitCoverageReport({entities:[db.entities[0]],
  permits:[{id:"p",name:"WA-named permit",state:"OR",expires:"2028-01-01"}]},"2026-12-24");
 assert.equal(r.projects[0].status,"no-matching-permit");
});
test("state code inside a word does not match",()=>{
 const r=permitCoverageReport({entities:[db.entities[0]],
  permits:[{id:"p",name:"Wastewater permit",expires:"2028-01-01"}]},"2026-12-24");
 assert.equal(r.projects[0].status,"no-matching-permit");
});
