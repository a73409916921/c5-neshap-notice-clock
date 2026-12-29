import test from "node:test";import assert from "node:assert/strict";
import {startMillenniumReport} from "../src/start_millennium.js";
const db={entities:[
 {meta:{startDate:"2027-03-01",noticeDate:"2027-02-01"}},
 {meta:{startDate:"2027-09-01"}},
 {meta:{startDate:"2020-01-01"}}]};
test("millennium board",()=>{const r=startMillenniumReport(db,"2026-12-25");
 assert.equal(r.total,2);assert.equal(r.unfiled,1);
 assert.equal(r.rows[0].millennium,"3m");});
test("empty",()=>{assert.equal(startMillenniumReport({entities:[]},"2026-12-25").total,0);});
