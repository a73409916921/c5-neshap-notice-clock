import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const wy=packFor("WY");
test("WY primary source (deq.wyoming.gov asbestos page, verified 2026-12-28)",()=>{
 assert.equal(wy.url,"https://deq.wyoming.gov/aqd/compliance/asbestos/");
 assert.equal(wy.noticeWorkingDays,10); assert.equal(wy.anyAmount,true);
 assert.equal(wy.demoAlways,true); assert.equal(wy.fee({sqft:1000}),0);
 assert.match(wy.feeNote,/No notification fee stated on WY DEQ/);
 assert.match(wy.notes,/any renovation creating\/disturbing RACM/);
 assert.match(wy.notes,/asbestos\.notice@wyo\.gov/);
 assert.match(wy.notes,/hard copy by mail/);
 assert.match(wy.notes,/<=4 dwelling units/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="WY"));});
