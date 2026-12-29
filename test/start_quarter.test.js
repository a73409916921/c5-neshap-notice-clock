import test from "node:test";import assert from "node:assert/strict";
import {startQuarterReport} from "../src/start_quarter.js";
const db={entities:[{meta:{startDate:"2027-02-01",noticeDate:"2027-01-01"}},
 {meta:{startDate:"2027-05-01"}}]};
test("quarters",()=>{const r=startQuarterReport(db,"2027-01-01");
 assert.equal(r.total,2);assert.equal(r.rows[0].quarter,"2027-Q1");
 assert.equal(r.rows[1].unfiled,1);});
test("empty safe",()=>{assert.equal(startQuarterReport({},"2027-01-01").total,0);});
