import test from "node:test";import assert from "node:assert/strict";
import {packVerificationReport,contentVerifiedAt} from "../src/pack_verification.js";
test("stamp parsing: dated, undated, invalid date",()=>{
 assert.equal(contentVerifiedAt({notes:"Primary x.gov verified 2026-12-28: fees"}),"2026-12-28");
 assert.equal(contentVerifiedAt({notes:"Primary-verified 2026-12-28 vs y.gov"}),"2026-12-28");
 assert.equal(contentVerifiedAt({notes:"no stamp here"}),null);
 assert.equal(contentVerifiedAt({notes:"verified 2026-13-40"}),null);
 assert.equal(contentVerifiedAt(null),null);});
test("real packs: 24/57 dated (15 on 2026-12-28 + AK,AL,AR,AS,AZ,CA,CO,CT,DE 2026-12-29), queue is the 33 undated",()=>{
 const r=packVerificationReport("2026-12-29");
 assert.equal(r.packs,57);assert.equal(r.dated,24);assert.equal(r.undated,33);
 assert.equal(r.stale,0);assert.equal(r.queue.length,33);
 assert.equal(r.queue[0].code,"FL");
 assert.ok(r.queue.every(x=>x.contentVerifiedAt===null));
 assert.equal(r.newest,"2026-12-29");
 assert.match(r.verdict,/24\/57/);assert.match(r.verdict,/Do not claim all packs are primary-verified/);});
test("queue order: undated first, then stale oldest-first",()=>{
 const packs={AA:{code:"AA",notes:"verified 2026-01-01"},BB:{code:"BB",notes:""},
  CC:{code:"CC",notes:"verified 2026-12-01"},DD:{code:"DD",notes:"verified 2025-06-01"}};
 const r=packVerificationReport("2026-12-28",{packs});
 assert.deepEqual(r.queue.map(x=>x.code),["BB","DD","AA"]);
 assert.equal(r.dated,3);assert.equal(r.stale,2);});
test("all dated and fresh clears the queue",()=>{
 const packs={AA:{code:"AA",notes:"verified 2026-12-20"}};
 const r=packVerificationReport("2026-12-28",{packs});
 assert.equal(r.queue.length,0);assert.match(r.verdict,/All 1 packs/);});
import {packVerificationCsv} from "../src/pack_verification.js";
test("csv worklist: header + 57 rows, queue numbered undated-first, urls present",()=>{
 const csv=packVerificationCsv("2026-12-29");const lines=csv.trimEnd().split("\n");
 assert.equal(lines[0],"queue,code,name,contentVerifiedAt,ageDays,stale,url");
 assert.equal(lines.length,58);
 assert.match(lines[1],/^1,FL,/);assert.match(lines[33],/^33,/);
 assert.match(lines[37],/^,[A-Z]{2,3},.*2026-12-28,1,,https?:\/\//);
 assert.ok(lines.slice(1).every(l=>/https?:\/\//.test(l)));});
test("csv escaping: commas/quotes in names quoted",()=>{
 const packs={AA:{code:"AA",name:'A, "B"',url:"https://x.gov",notes:""}};
 const csv=packVerificationCsv("2026-12-28",{packs});
 assert.match(csv,/1,AA,"A, ""B""",,,,https:\/\/x\.gov/);});
