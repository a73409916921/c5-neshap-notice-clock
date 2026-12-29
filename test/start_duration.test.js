import test from "node:test";import assert from "node:assert/strict";
import {startDurationReport} from "../src/start_duration.js";
const db={entities:[{meta:{startDate:"2027-01-04",durationDays:5,noticeDate:"2026-12-20"}},
 {meta:{startDate:"2027-01-06"}}]};
test("bands",()=>{const r=startDurationReport(db,"2027-01-01");
 assert.equal(r.total,2);assert.equal(r.assumed,1);
 assert.equal(r.rows.find(x=>x.band==="4-7d").filed,1);});
test("empty safe",()=>{assert.equal(startDurationReport({},"2027-01-01").total,0);});
