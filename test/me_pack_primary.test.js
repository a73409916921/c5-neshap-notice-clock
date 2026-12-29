import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const me=packFor("ME");
test("ME primary source (maine.gov DEP forms + 38 MRSA 1273/1278/352, verified 2026-12-28)",()=>{
 assert.equal(me.url,"https://www.maine.gov/dep/waste/asbestos/forms.html");
 assert.equal(me.sqft,3); assert.equal(me.linearFt,3); assert.equal(me.demoAlways,true);
 // 38 MRSA 352 Table II G boundaries: >100 $100, >=500sq/2500lin $150, >=1000sq/5000lin $300, <=100 $0
 assert.equal(me.fee({sqft:100}),0); assert.equal(me.fee({linearFt:100}),0);
 assert.equal(me.fee({sqft:101}),100); assert.equal(me.fee({sqft:499}),100);
 assert.equal(me.fee({sqft:500}),150); assert.equal(me.fee({linearFt:2500}),150);
 assert.equal(me.fee({sqft:999}),150);
 assert.equal(me.fee({sqft:1000}),300); assert.equal(me.fee({linearFt:5000}),300);
 assert.match(me.feeNote,/single-unit residential exempt/);
 assert.match(me.feeNote,/late notice fee doubled/);
 assert.match(me.notes,/postmarked >=10 calendar days or delivered >=5 working days/);
 assert.match(me.notes,/even if no asbestos/);
 assert.match(me.notes,/Forms A\/N\/R/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts["law-text"],0); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="ME"));});
