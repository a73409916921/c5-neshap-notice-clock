import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const de=packFor("DE");
test("DE primary source (dnrec.delaware.gov renovation/demolition, verified 2026-12-29)",()=>{
 assert.match(de.url,/dnrec\.delaware\.gov/); assert.equal(de.noticeWorkingDays,10);
 assert.equal(de.demoAlways,true); assert.equal(de.sqft,160); assert.equal(de.linearFt,260);
 assert.equal(de.fee({kind:"demolition"}),0); assert.equal(de.fee({kind:"renovation",sqft:500}),0);
 assert.match(de.citation,/16 Del\. C\. ch\. 78/); assert.match(de.citation,/1121/); assert.match(de.citation,/4103/);
 assert.match(de.feeNote,/verify before filing/); assert.match(de.revisionNote,/not stated/);
 assert.match(de.notes,/even if no asbestos/); assert.match(de.notes,/<260 linear ft, <160 sq ft, or <35 cu ft/);
 assert.match(de.notes,/Digital DNREC/); assert.match(de.notes,/fire-company/);
 assert.equal(contentVerifiedAt(de),"2026-12-29");});
