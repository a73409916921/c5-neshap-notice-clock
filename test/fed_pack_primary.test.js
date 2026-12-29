import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const fed=packFor("FED");
test("FED primary source (govinfo CFR 2025-07-01, verified 2026-12-28)",()=>{
 assert.equal(fed.url,"https://www.govinfo.gov/content/pkg/CFR-2025-title40-vol10/xhtml/CFR-2025-title40-vol10-sec61-145.html");
 assert.equal(fed.noticeWorkingDays,10); assert.equal(fed.demoAlways,true);
 assert.equal(fed.sqft,160); assert.equal(fed.linearFt,260); assert.equal(fed.fee({}),null);
 assert.match(fed.notes,/sub-threshold\/no-asbestos demolition still notifies/);
 assert.match(fed.notes,/≥20%/); assert.match(fed.notes,/following working day/);
 assert.match(fed.notes,/35 cu ft/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts["law-text"],0); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="FED"));});
