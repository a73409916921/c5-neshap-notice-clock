import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const ut=packFor("UT");
test("UT primary source (deq.utah.gov, R307-801-11)",()=>{
 assert.match(ut.url,/deq\.utah\.gov\/daq\/asbestos/);
 assert.match(ut.citation,/R307-801-11/);
 assert.match(ut.notes,/1992-01-01/);
 const r=packProvenanceReport();
 assert.ok(r.counts["primary-gov"]>=44);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="UT"));});
test("UT demo fee scales with structureSqft, default 1 unit",()=>{
 assert.equal(ut.fee({kind:"demolition"}),125);
 assert.equal(ut.fee({kind:"demolition",structureSqft:5000}),125);
 assert.equal(ut.fee({kind:"demolition",structureSqft:5001}),200);
 assert.equal(ut.fee({kind:"demolition",structureSqft:20000}),350);});
test("UT renovation fee only at NESHAP size; sub-NESHAP $0",()=>{
 assert.equal(ut.fee({kind:"renovation",sqft:160}),165);
 assert.equal(ut.fee({kind:"renovation",linearFt:260}),165);
 assert.equal(ut.fee({kind:"renovation",cuft:35}),165);
 assert.equal(ut.fee({kind:"renovation",sqft:100,linearFt:100}),0);
 assert.equal(ut.fee({kind:"renovation",sqft:3}),0);});
