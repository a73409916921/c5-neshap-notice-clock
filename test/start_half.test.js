import test from "node:test";import assert from "node:assert/strict";
import {startHalfReport} from "../src/start_half.js";
test("halves",()=>{const r=startHalfReport({entities:[
 {meta:{startDate:"2027-02-01",noticeDate:"2027-01-01"}},
 {meta:{startDate:"2027-09-01"}}]},"2027-01-01");
 assert.equal(r.rows[0].half,"2027-H1");assert.equal(r.unfiled,1);});
test("empty safe",()=>{assert.equal(startHalfReport({},"2027-01-01").total,0);});
