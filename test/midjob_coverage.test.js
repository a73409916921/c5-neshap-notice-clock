import test from "node:test";import assert from "node:assert/strict";
import {midjobCoverageReport} from "../src/midjob_coverage.js";
// 60-day WA job starting 2027-01-04 ends 2027-03-04.
const job={id:"1",name:"Long Abatement",meta:{state:"WA",startDate:"2027-01-04",durationDays:60}};
test("credential expiring day 45 of 60 is a mid-job gap coverage-at-start misses",()=>{
 const db={entities:[job],
  credentials:[{name:"Sam Sup",state:"WA",expires:"2027-02-17"}],
  permits:[{name:"WA contractor permit",state:"WA",expires:"2027-12-31"}]};
 const r=midjobCoverageReport(db,"2026-12-25");
 assert.equal(r.gapCount,1);
 const row=r.projects[0];
 assert.equal(row.status,"credential-gap");
 assert.equal(row.endDate,"2027-03-04");
 assert.equal(row.credential.gapStart,"2027-02-18");
 assert.equal(row.credential.uncoveredDays,15);
 assert.equal(row.permit.fullSpan,true);
 assert.match(r.verdict,/worst Long Abatement uncovered for its last 15d/);});
test("full-span credential + permit (name-matched) is covered; second credential can close the gap",()=>{
 const db={entities:[job],
  credentials:[{name:"Sam Sup",state:"WA",expires:"2027-02-17"},
               {name:"Pat Sup",state:"WA",expires:"2027-06-30"}],
  permits:[{name:"WA state permit",expires:"2027-03-04"}]}; // expires on end date = covered
 const r=midjobCoverageReport(db,"2026-12-25");
 assert.equal(r.gapCount,0);
 assert.equal(r.projects[0].status,"covered-full-span");
 assert.match(r.verdict,/through its end date/);});
test("permit-only gap, both-gap, and uncovered-at-start are distinct",()=>{
 const db={entities:[job,
   {id:"2",name:"Both Gap",meta:{state:"OR",startDate:"2027-01-04",durationDays:60}},
   {id:"3",name:"No Paper",meta:{state:"CA",startDate:"2027-01-04",durationDays:60}}],
  credentials:[{name:"Sam",state:"WA",expires:"2027-12-31"},
               {name:"Ora",state:"OR",expires:"2027-02-01"}],
  permits:[{name:"WA permit",state:"WA",expires:"2027-02-01"},
           {name:"OR permit",state:"OR",expires:"2027-02-01"}]};
 const r=midjobCoverageReport(db,"2026-12-25");
 const byName=Object.fromEntries(r.projects.map(p=>[p.project,p.status]));
 assert.equal(byName["Long Abatement"],"permit-gap");
 assert.equal(byName["Both Gap"],"both-gap");
 assert.equal(byName["No Paper"],"uncovered-at-start");
 assert.equal(r.gapCount,2);assert.equal(r.uncoveredAtStart,1);});
test("finished jobs and impossible dates skipped; missing duration flagged assumed",()=>{
 const db={entities:[
   {id:"1",name:"Done",meta:{state:"WA",startDate:"2026-11-01",durationDays:10}},
   {id:"2",name:"Bad Date",meta:{state:"WA",startDate:"2027-02-30",durationDays:10}},
   {id:"3",name:"One Day",meta:{state:"WA",startDate:"2027-01-04"}}],
  credentials:[{name:"Sam",state:"WA",expires:"2027-01-04"}],
  permits:[{name:"WA permit",state:"WA",expires:"2027-01-04"}]};
 const r=midjobCoverageReport(db,"2026-12-25");
 assert.equal(r.projects.length,1);
 assert.equal(r.projects[0].durationAssumed,true);
 assert.equal(r.projects[0].status,"covered-full-span");});
test("active job already past start still flagged before its gap",()=>{
 const db={entities:[{id:"1",name:"Running",meta:{state:"WA",startDate:"2026-12-20",durationDays:30}}],
  credentials:[{name:"Sam",state:"WA",expires:"2027-01-10"}],
  permits:[{name:"WA permit",state:"WA",expires:"2027-12-31"}]};
 const r=midjobCoverageReport(db,"2026-12-25");
 assert.equal(r.projects[0].status,"credential-gap");
 assert.equal(r.projects[0].credential.uncoveredDays,8);}); // ends 2027-01-18
