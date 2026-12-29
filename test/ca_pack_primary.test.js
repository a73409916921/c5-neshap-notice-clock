import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const ca=packFor("CA");
test("CA primary source (aqmd.gov Rule 1403 FAQ + Rule 301(o) fees, verified 2026-12-29)",()=>{
 assert.match(ca.url,/aqmd\.gov/); assert.equal(ca.noticeWorkingDays,10);
 assert.equal(ca.demoAlways,true); assert.equal(ca.sqft,100);
 assert.equal(ca.fee({sqft:1000}),81.61); assert.equal(ca.fee({sqft:1001}),249.59);
 assert.equal(ca.fee({sqft:5000}),249.59); assert.equal(ca.fee({sqft:100000}),1327.75);
 assert.equal(ca.fee({sqft:100001}),2212.92);
 assert.match(ca.feeNote,/Revision \$30\.22/); assert.match(ca.feeNote,/Rule 301\(o\)/);
 assert.match(ca.citation,/19827\.5/); assert.match(ca.notes,/\(j\)\(9\)/);
 assert.match(ca.notes,/exactly-100/); assert.match(ca.notes,/Web Application|PO Box 55641/);
 assert.equal(contentVerifiedAt(ca),"2026-12-29");});
