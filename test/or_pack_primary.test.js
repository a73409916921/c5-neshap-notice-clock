import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const or=packFor("OR");
test("OR primary source (oregon.gov DEQ forms, verified 2026-12-28)",()=>{
 assert.equal(or.url,"https://www.oregon.gov/deq/hazards-and-cleanup/pages/asbestos-forms.aspx");
 assert.equal(or.noticeWorkingDays,10); assert.equal(or.demoAlways,true);
 assert.equal(or.sqft,80); assert.equal(or.linearFt,40);
 assert.match(or.notes,/Your DEQ Online/);
 assert.match(or.notes,/ASN-1/); assert.match(or.notes,/ASN-6/);
 assert.match(or.notes,/amounts not stated on forms page/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="OR"));});
