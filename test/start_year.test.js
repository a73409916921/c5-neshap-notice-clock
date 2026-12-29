import test from "node:test";import assert from "node:assert/strict";
import {startYearReport} from "../src/start_year.js";
const db={entities:[{meta:{startDate:"2027-02-01",noticeDate:"2027-01-01"}},
 {meta:{startDate:"2028-05-01"}},{meta:{startDate:"2026-01-01"}}]};
test("years",()=>{const r=startYearReport(db,"2027-01-01");
 assert.equal(r.total,2);assert.equal(r.rows[0].year,"2027");
 assert.equal(r.rows[0].filed,1);assert.equal(r.rows[1].unfiled,1);});
test("empty safe",()=>{assert.equal(startYearReport({},"2027-01-01").total,0);});
