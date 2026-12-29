import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const mt=packFor("MT");
test("MT primary source (deq.mt.gov MTACP03-R8 + app.mt.gov, verified 2026-12-28)",()=>{
 assert.match(mt.url,/^https:\/\/deq\.mt\.gov\//);
 assert.equal(mt.sqft,10); assert.equal(mt.linearFt,3); assert.equal(mt.demoAlways,true);
 // AUMs are summed sq+lin+cu, not max: 60+60=120 -> $150 (max would be $100)
 assert.equal(mt.fee({sqft:100}),100); assert.equal(mt.fee({sqft:60,linearFt:60}),150);
 assert.equal(mt.fee({sqft:200}),150); assert.equal(mt.fee({cuft:400}),200);
 assert.equal(mt.fee({sqft:100001}),16000);
 assert.equal(mt.fee({kind:"demolition"}),100);
 assert.equal(mt.fee({transportDisposalOnly:true,sqft:5000}),100);
 assert.match(mt.feeNote,/emergency renovation \$300 \+ AUM/);
 assert.match(mt.notes,/regardless of asbestos presence\/absence/);
 assert.match(mt.notes,/app\.mt\.gov\/AsbestosPermits/);
 const r=packProvenanceReport();
 assert.ok(r.counts["primary-gov"]>=55); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="MT"));
 assert.ok(!r.upgradeQueue.some(x=>x.code==="NJ"));});
