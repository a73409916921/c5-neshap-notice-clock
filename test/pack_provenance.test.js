import test from "node:test";import assert from "node:assert/strict";
import {packProvenanceReport,classifySource} from "../src/pack_provenance.js";
test("host classification tiers",()=>{
 assert.equal(classifySource("https://www.epa.gov/x").tier,"primary-gov");
 assert.equal(classifySource("https://adeq.state.ar.us/x").tier,"primary-gov");
 assert.equal(classifySource("https://www.law.cornell.edu/x").tier,"law-text");
 assert.equal(classifySource("https://referencesource.org/x").tier,"secondary");
 assert.equal(classifySource("").tier,"missing");
 assert.equal(classifySource("not a url").tier,"missing");});
test("real packs: counts sum to 57, all primary-gov by host (2026-12-28)",()=>{
 const r=packProvenanceReport();
 assert.equal(r.packs,57);
 assert.equal(Object.values(r.counts).reduce((a,b)=>a+b,0),57);
 assert.ok(r.counts["primary-gov"]>r.packs/2);
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.upgradeQueue.length,0);
 assert.match(r.verdict,/host tier only/); assert.match(r.verdict,/do not claim all packs are primary-verified/);});
test("upgrade queue weakest-first, no primary-gov rows",()=>{
 const r=packProvenanceReport();
 assert.ok(r.upgradeQueue.every(x=>x.tier!=="primary-gov"));
 const tiers=r.upgradeQueue.map(x=>x.tier);
 assert.ok(tiers.indexOf("law-text")===-1||tiers.lastIndexOf("secondary")<tiers.indexOf("law-text"));});
test("synthetic all-primary packs clear the queue",()=>{
 const packs={AA:{code:"AA",name:"A",url:"https://aa.gov/x"}};
 const r=packProvenanceReport({packs});
 assert.equal(r.primaryPct,100);assert.equal(r.upgradeQueue.length,0);});
