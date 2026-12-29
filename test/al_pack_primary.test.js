import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const al=packFor("AL");
test("AL primary source (adem.alabama.gov Form 496/AEPACS, verified 2026-12-29)",()=>{
 assert.equal(al.url,"https://adem.alabama.gov/air/forms");
 assert.equal(al.noticeWorkingDays,10); assert.equal(al.demoAlways,true);
 assert.equal(al.sqft,160); assert.equal(al.linearFt,260);
 assert.equal(al.fee({sqft:1000}),0);
 assert.match(al.citation,/AEPACS/);
 assert.match(al.notes,/10 weekdays/);
 assert.match(al.notes,/35 cu ft RACM/);
 assert.match(al.notes,/survey by Alabama licensed inspector/);
 assert.match(al.notes,/Jefferson County \/ City of Huntsville/);
 assert.match(al.feeNote,/verify before filing/);
 assert.equal(contentVerifiedAt(al),"2026-12-29");});
