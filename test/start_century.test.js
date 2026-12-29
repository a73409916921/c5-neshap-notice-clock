import test from "node:test";import assert from "node:assert/strict";
import {startCenturyReport} from "../src/start_century.js";
const db={entities:[
 {meta:{startDate:"2027-03-01",noticeDate:"2027-02-01"}},
 {meta:{startDate:"2027-09-01"}},
 {meta:{startDate:"2020-01-01"}}]};
test("century board",()=>{const r=startCenturyReport(db,"2026-12-25");
 assert.equal(r.total,2);assert.equal(r.unfiled,1);
 assert.equal(r.rows[0].century,"21c");});
test("empty",()=>{assert.equal(startCenturyReport({entities:[]},"2026-12-25").total,0);});
