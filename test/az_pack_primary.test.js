import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const az=packFor("AZ");
test("AZ primary source (air.azdeq.gov/asbestos + legacy.azdeq.gov, verified 2026-12-29)",()=>{
 assert.equal(az.url,"https://air.azdeq.gov/asbestos");
 assert.equal(az.noticeWorkingDays,10); assert.equal(az.demoAlways,true);
 assert.equal(az.sqft,160); assert.equal(az.linearFt,260);
 assert.equal(az.fee({kind:"demolition",sqft:500}),0);
 assert.match(az.agency,/12 jurisdictional counties/);
 assert.match(az.agency,/EPA Region 9 sole jurisdiction on tribal lands/);
 assert.match(az.citation,/R18-2-1101\(A\)\(8\)/);
 assert.match(az.feeNote,/No state notification\/permit fee/);
 assert.doesNotMatch(az.feeNote,/Pinal \$100\/notification\)/);
 assert.match(az.notes,/AHERA-certified building inspector/);
 assert.match(az.notes,/Rule 370/);
 assert.match(az.notes,/35 cubic meters/);
 assert.equal(contentVerifiedAt(az),"2026-12-29");});
