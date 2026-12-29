import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const mo=packFor("MO");
test("MO primary source (dnrservices.mo.gov APCP asbestos + MO 780-1226/1923/1556, verified 2026-12-28)",()=>{
 assert.equal(mo.url,"https://dnrservices.mo.gov/env/apcp/asbestos/index.htm");
 assert.equal(mo.sqft,160); assert.equal(mo.linearFt,260); assert.equal(mo.demoAlways,true);
 // $200 abatement only at/above 160 sq / 260 lin / 35 cu; courtesy below = no fee; $100 demolition
 assert.equal(mo.fee({sqft:160}),200); assert.equal(mo.fee({linearFt:260}),200); assert.equal(mo.fee({cuft:35}),200);
 assert.equal(mo.fee({sqft:159,linearFt:259,cuft:34}),0); assert.equal(mo.fee({}),0);
 assert.equal(mo.fee({kind:"demolition"}),100); assert.equal(mo.fee({kind:"demolition",sqft:500}),100);
 assert.match(mo.feeNote,/courtesy notification below threshold, no fee/);
 assert.match(mo.feeNote,/state fee exempt if local agency fee paid/);
 assert.match(mo.revisionNote,/780-1556/);
 assert.match(mo.notes,/even if no asbestos/);
 assert.match(mo.notes,/does not satisfy demolition notification 780-1923/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts["law-text"],0); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="MO"));});
