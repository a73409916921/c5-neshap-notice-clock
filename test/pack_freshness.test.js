import test from "node:test";import assert from "node:assert/strict";
import {packFreshnessReport,PACK_SNAPSHOT_DATE} from "../src/pack_freshness.js";
test("real packs audited with snapshot age",()=>{
 const r=packFreshnessReport("2026-12-26");
 assert.equal(r.snapshotDate,PACK_SNAPSHOT_DATE);
 assert.equal(r.snapshotAgeDays,4);
 assert.equal(r.stale,false);
 assert.ok(r.packs>=50);
 assert.equal(r.complete+r.incomplete,r.packs);});
test("stale snapshot flagged",()=>{
 const r=packFreshnessReport("2027-06-01");
 assert.equal(r.stale,true);
 assert.match(r.verdict,/re-verify/);});
test("incomplete pack fields named",()=>{
 const packs={XX:{code:"XX",name:"Nowhere",citation:"",url:"",agency:"A",feeNote:""}};
 const r=packFreshnessReport("2026-12-26",{packs});
 assert.equal(r.incomplete,1);
 assert.deepEqual(r.rows[0].missing,["citation","url","feeNote"]);});
