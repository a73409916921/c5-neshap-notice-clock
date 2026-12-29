import test from "node:test";import assert from "node:assert/strict";
import {filingWindowReport,practicalFileBy,isBusinessDay} from "../src/filing_window.js";
// 2027-01-01 is a Friday and a federal holiday; 2026-12-31 Thu is business.
test("holiday/weekend walk-back",()=>{
 assert.equal(isBusinessDay("2027-01-01"),false); // Fri, New Year's Day
 assert.equal(practicalFileBy("2027-01-01"),"2026-12-31");
 assert.equal(practicalFileBy("2027-01-03"),"2026-12-31"); // Sun -> Thu (Fri holiday)
 assert.equal(practicalFileBy("2026-12-31"),"2026-12-31"); // already business
 assert.equal(practicalFileBy("2027-02-30"),null); // impossible date
});
test("report: unfiled only, shifted flagged, practical slack tighter",()=>{
 const db={entities:[
  {id:"a",name:"Cal",meta:{state:"CT",startDate:"2027-01-15",sqft:5000}},
  {id:"b",name:"Filed",meta:{state:"CT",startDate:"2027-01-15",noticeDate:"2026-12-20"}},
  {id:"c",name:"NoStart",meta:{state:"CT"}},
  {id:"d",name:"BadDate",meta:{state:"CT",startDate:"2027-02-30"}}]};
 const r=filingWindowReport(db,"2026-12-24");
 assert.equal(r.rows.length,1);
 const row=r.rows[0];
 assert.equal(row.timing,"calendar");
 assert.ok(isBusinessDay(row.practicalFileBy));
 assert.ok(row.practicalFileBy<=row.deadline);
 assert.equal(row.practicalSlackDays,row.slackDays-row.daysLost);
 assert.equal(r.counts.total,1);
});
test("empty safe",()=>assert.deepEqual(filingWindowReport({},"2026-12-24").rows,[]));
