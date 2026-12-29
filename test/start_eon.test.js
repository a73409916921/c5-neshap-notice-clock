import test from "node:test";import assert from "node:assert/strict";
import {startEonReport} from "../src/start_eon.js";
const db={entities:[
 {meta:{startDate:"2027-03-01",noticeDate:"2027-02-01"}},
 {meta:{startDate:"2027-09-01"}},
 {meta:{startDate:"2020-01-01"}}]};
test("eon board",()=>{const r=startEonReport(db,"2026-12-25");
 assert.equal(r.total,2);assert.equal(r.unfiled,1);
 assert.equal(r.rows[0].eon,"1e");});
test("empty",()=>{assert.equal(startEonReport({entities:[]},"2026-12-25").total,0);});
