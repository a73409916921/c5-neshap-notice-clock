import test from "node:test";import assert from "node:assert/strict";
import {startLeadReport} from "../src/start_lead.js";
test("banded by lead time, tight unfiled flagged",()=>{
 const r=startLeadReport({entities:[
  {name:"A",meta:{startDate:"2026-12-27"}},                       // 3d unfiled
  {name:"B",meta:{startDate:"2027-01-05",noticeDate:"2026-12-20"}}, // 12d filed
  {name:"C",meta:{startDate:"2027-03-01"}},                       // 67d unfiled
  {name:"D",meta:{startDate:"2026-12-01"}}]},"2026-12-24");       // past, excluded
 assert.equal(r.total,3);assert.equal(r.unfiled,2);assert.equal(r.tightUnfiled,1);
 assert.equal(r.rows[0].unfiled,1);assert.equal(r.rows[1].filed,1);
 assert.equal(r.rows[4].total,1);assert.match(r.verdict,/file those first/);});
test("empty",()=>{assert.match(startLeadReport({entities:[]},"2026-12-24").verdict,/No upcoming/);});
