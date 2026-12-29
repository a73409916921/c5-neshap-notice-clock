import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const ct=packFor("CT");
test("CT primary source (portal.ct.gov DPH fees + RCSA 19a-332a-3, verified 2026-12-29)",()=>{
 assert.match(ct.url,/portal\.ct\.gov/); assert.equal(ct.noticeWorkingDays,10);
 assert.equal(ct.timing,"calendar"); assert.equal(ct.demoAlways,true);
 assert.equal(ct.sqft,25); assert.equal(ct.linearFt,10);
 assert.equal(ct.fee({kind:"demolition"}),50);
 assert.equal(ct.fee({kind:"renovation",sqft:100}),100);
 assert.equal(ct.fee({kind:"renovation",sqft:160,cost:100000}),1100);
 assert.equal(ct.fee({kind:"renovation",sqft:5000,cost:1000000}),5000);
 assert.equal(ct.fee({kind:"renovation",sqft:500}),100);
 assert.match(ct.citation,/19a-332a-3/); assert.match(ct.feeNote,/AWP \$200/);
 assert.match(ct.notes,/>10 linear ft or >25 sq ft/); assert.match(ct.notes,/no asbestos/);
 assert.match(ct.revisionNote,/quarterly/); assert.match(ct.revisionNote,/1 working day/);
 assert.equal(contentVerifiedAt(ct),"2026-12-29");});
