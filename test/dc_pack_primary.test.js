import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const dc=packFor("DC");
test("DC primary source (doee.dc.gov asbestos-permitting, verified 2026-12-28)",()=>{
 assert.equal(dc.url,"https://doee.dc.gov/service/asbestos-permitting");
 assert.match(dc.feeNote,/eff\. 2009-01-01/); assert.doesNotMatch(dc.feeNote,/CPI/);
 assert.match(dc.notes,/before 2000/); assert.match(dc.revisionNote,/30 days/);
 const r=packProvenanceReport();
 assert.ok(r.counts["primary-gov"]>=45); assert.ok(r.counts.secondary<=5);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="DC"));});
test("DC fee tiers: sub-threshold $0, $641 mid, $1,122 high/blanket",()=>{
 assert.equal(dc.fee({sqft:160}),0); assert.equal(dc.fee({linearFt:260}),0);
 assert.equal(dc.fee({sqft:161}),641); assert.equal(dc.fee({linearFt:2600}),641);
 assert.equal(dc.fee({sqft:1601}),1122); assert.equal(dc.fee({linearFt:2601}),1122);
 assert.equal(dc.fee({sqft:500,blanket:true}),1122);});
