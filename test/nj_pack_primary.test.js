import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {packProvenanceReport} from "../src/pack_provenance.js";
const nj=packFor("NJ");
test("NJ primary source (nj.gov ASB-41 + notifications guide, verified 2026-12-28)",()=>{
 assert.match(nj.url,/^https:\/\/www\.nj\.gov\//);
 assert.equal(nj.timing,"calendar"); assert.equal(nj.noticeWorkingDays,10);
 assert.equal(nj.sqft,3); assert.equal(nj.linearFt,3); assert.equal(nj.fee({}),200);
 assert.match(nj.feeNote,/Commissioner of Labor and Workforce Development/);
 assert.match(nj.notes,/BOTH DOL/); assert.match(nj.notes,/ASB-41/);
 assert.match(nj.notes,/Subchapter 8/); assert.match(nj.notes,/Intent To Dispose/);
 assert.match(nj.notes,/2032/);
 assert.match(nj.revisionNote,/fax or express delivery/);
 const r=packProvenanceReport();
 assert.equal(r.counts["primary-gov"],57); assert.equal(r.counts["law-text"],0); assert.equal(r.counts.secondary,0);
 assert.deepEqual(r.upgradeQueue,[]);});
