import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const co=packFor("CO");
test("CO primary source (cdphe.colorado.gov Reg 8 Part B, verified 2026-12-29)",()=>{
 assert.match(co.url,/cdphe\.colorado\.gov/); assert.equal(co.noticeWorkingDays,10);
 assert.equal(co.demoAlways,true); assert.equal(co.sqft,160); assert.equal(co.linearFt,260);
 assert.equal(co.sfSqft,32); assert.equal(co.sfLinearFt,50);
 assert.equal(co.fee({kind:"demolition",sqft:0}),50);
 assert.equal(co.fee({kind:"demolition",sqft:2080}),65);
 assert.equal(co.fee({kind:"demolition",sqft:10000}),100);
 assert.equal(co.fee({kind:"renovation",sqft:500}),400);
 assert.match(co.feeNote,/\$180\/\$300\/\$420/); assert.match(co.feeNote,/verify before filing/);
 assert.match(co.citation,/Regulation No\. 8/); assert.match(co.notes,/55-gal drum/);
 assert.match(co.notes,/1988/); assert.match(co.notes,/even if no asbestos/);
 assert.equal(contentVerifiedAt(co),"2026-12-29");});
