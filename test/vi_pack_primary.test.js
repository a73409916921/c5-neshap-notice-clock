import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const vi=packFor("VI");
test("VI primary source (dpnr.vi.gov APC, verified 2026-12-28)",()=>{
 assert.equal(vi.url,"https://dpnr.vi.gov/environmental-protection/air-pollution-control-program/");
 assert.equal(vi.noticeWorkingDays,10); assert.equal(vi.demoAlways,true);
 assert.equal(vi.sqft,160); assert.equal(vi.linearFt,260);
 assert.equal(vi.fee({sqft:1000}),null);
 assert.match(vi.feeNote,/No notification fee stated on DPNR/);
 assert.match(vi.notes,/12 V\.I\.C\. ch\. 9/);
 assert.match(vi.notes,/EPA lists Region 2 as the asbestos NESHAP contact/);
 assert.match(vi.notes,/Delivery method not stated/);
 assert.doesNotMatch(vi.notes,/abatement plan approval/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="VI"));});
