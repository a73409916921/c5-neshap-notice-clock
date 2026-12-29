import test from "node:test";import assert from "node:assert/strict";
import {startWorkloadReport} from "../src/start_workload.js";
const db={entities:[
 {meta:{startDate:"2027-01-04",durationDays:3,noticeDate:"2026-12-20"}},
 {meta:{startDate:"2027-01-06"}},
 {meta:{startDate:"2026-12-01",durationDays:9}}]};
test("crew-days by week",()=>{const r=startWorkloadReport(db,"2027-01-01");
 assert.equal(r.total,2);assert.equal(r.crewDays,4);
 assert.equal(r.unfiledCrewDays,1);assert.equal(r.assumed,1);
 assert.equal(r.rows[0].week,"2027-01-04");});
test("empty safe",()=>{assert.equal(startWorkloadReport({},"2027-01-01").total,0);});
