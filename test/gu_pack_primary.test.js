import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const gu=packFor("GU");
test("GU primary source (epa.guam.gov/apc, verified 2026-12-28)",()=>{
 assert.equal(gu.url,"https://epa.guam.gov/apc/");
 assert.equal(gu.noticeWorkingDays,10); assert.equal(gu.demoAlways,true);
 assert.equal(gu.fee({sqft:1000}),null);
 assert.match(gu.feeNote,/No notification fee stated on Guam EPA/);
 assert.match(gu.notes,/40 CFR Part 61, Subpart M and AHERA/);
 assert.match(gu.notes,/Delivery method not stated/);
 assert.doesNotMatch(gu.notes,/Certified mail/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="GU"));});
