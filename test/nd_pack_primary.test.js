import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const nd=packFor("ND");
test("ND primary source (deq.nd.gov SFN 17987 2/2023, verified 2026-12-28)",()=>{
 assert.equal(nd.url,"https://deq.nd.gov/Forms/WM/Asbestos/SFN17987.pdf");
 assert.match(nd.citation,/SFN 17987 \(2\/2023\)/);
 assert.equal(nd.noticeWorkingDays,10); assert.equal(nd.fee({sqft:1000}),0);
 assert.match(nd.feeNote,/No fee stated on SFN 17987/);
 assert.match(nd.notes,/complete forms only/);
 assert.match(nd.notes,/fax requires mailed signed original/);
 assert.match(nd.notes,/SFN 8509/); assert.match(nd.notes,/SFN 50278/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts.secondary,0);
 assert.ok(!r.upgradeQueue.some(x=>x.code==="ND"));});
