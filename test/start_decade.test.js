import test from "node:test";import assert from "node:assert/strict";
import {startDecadeReport} from "../src/start_decade.js";
test("decades",()=>{const r=startDecadeReport({entities:[
 {meta:{startDate:"2027-01-04",noticeDate:"2026-12-01"}},
 {meta:{startDate:"2031-01-04"}}]},"2027-01-01");
 assert.equal(r.rows[0].decade,"2020s");assert.equal(r.unfiled,1);});
test("empty safe",()=>{assert.equal(startDecadeReport({},"2027-01-01").total,0);});
