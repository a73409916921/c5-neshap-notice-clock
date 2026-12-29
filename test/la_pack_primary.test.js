import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const la=packFor("LA");
test("LA primary source (deq.louisiana.gov AAC-2(a) r10, verified 2026-12-28)",()=>{
 assert.equal(la.url,"https://www.deq.louisiana.gov/assets/AAC-2a_form_7077_r10.pdf");
 assert.match(la.citation,/5151\.F\.1/); assert.match(la.feeNote,/\$5,000 unlimited/);
 assert.match(la.notes,/negative declaration AAC-2\(b\) >=5 working days/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="LA"));});
test("LA fee: sub-threshold $0, per-load $73/$109, unlimited $5,000",()=>{
 assert.equal(la.fee({}),73);
 assert.equal(la.fee({sqft:63}),0); assert.equal(la.fee({linearFt:59}),0);
 assert.equal(la.fee({cuft:26}),0); assert.equal(la.fee({sqft:64}),73);
 assert.equal(la.fee({linearFt:60}),73); assert.equal(la.fee({cuft:27}),73);
 assert.equal(la.fee({sqft:10,linearFt:100}),73);
 assert.equal(la.fee({sqft:500,advfLoads:3}),219);
 assert.equal(la.fee({sqft:500,emergency:true}),109);
 assert.equal(la.fee({sqft:500,emergency:true,advfLoads:2}),218);
 assert.equal(la.fee({sqft:500,unlimitedAdvf:true}),5000);});
