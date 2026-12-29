import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const as=packFor("AS");
test("AS primary source (40 CFR 61.04 govinfo + epa.gov NESHAP, verified 2026-12-29)",()=>{
 assert.equal(as.url,"https://www.epa.gov/stationary-sources-air-pollution/asbestos-national-emission-standards-hazardous-air-pollutants");
 assert.equal(as.noticeWorkingDays,10); assert.equal(as.demoAlways,true);
 assert.equal(as.sqft,160); assert.equal(as.linearFt,260);
 assert.equal(as.fee({kind:"demolition",sqft:500}),null);
 assert.match(as.agency,/ENF 2-1/); assert.match(as.agency,/Pago Pago/);
 assert.match(as.citation,/61\.04\(a\),\(b\)\(56\),\(c\)\(9\)/);
 assert.match(as.notes,/no Subpart M delegation table for AS/);
 assert.match(as.notes,/verify whether an AS-EPA copy/);
 assert.match(as.feeNote,/unknown \(null\)/);
 assert.equal(contentVerifiedAt(as),"2026-12-29");});
