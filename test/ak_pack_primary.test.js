import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const ak=packFor("AK");
test("AK primary source (dec.alaska.gov C&D page, verified 2026-12-29)",()=>{
 assert.equal(ak.url,"https://dec.alaska.gov/eh/solid-waste/how-do-i-dispose-of/construction-and-demolition/");
 assert.equal(ak.noticeWorkingDays,10); assert.equal(ak.demoAlways,true);
 assert.equal(ak.sqft,160); assert.equal(ak.linearFt,260);
 assert.equal(ak.fee({sqft:1000}),0);
 assert.match(ak.notes,/building survey by trained person/);
 assert.match(ak.notes,/residential >4 units/);
 assert.match(ak.notes,/US EPA Region 10 \(20-C04\), 12000 6th Ave Suite 155, Seattle, WA 98191/);
 assert.match(ak.notes,/No notification fee stated/);
 assert.equal(contentVerifiedAt(ak),"2026-12-29");});
