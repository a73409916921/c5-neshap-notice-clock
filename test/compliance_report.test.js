import test from "node:test";import assert from "node:assert/strict";
import {complianceReport,complianceReportCsv} from "../src/compliance_report.js";
const db={milestones:[
 {id:"m1",project:"FAC1",kind:"final-clearance",label:"final-clearance",state:"TX",due:"2026-12-20",done:false,evidenceDone:["notice-copy"]},
 {id:"m2",project:"FAC2",kind:"closeout",label:"closeout",state:"WA",due:"2027-02-01",done:false}],
 credentials:[
 {id:"c1",name:"Sam",type:"worker",expires:"2026-12-01",state:"TX",owner:"Ops"},
 {id:"c2",name:"Ivy",type:"inspector",expires:"2027-06-01",state:"WA"}]};
test("aggregate report: score, overdue, missing evidence, actions",()=>{
 const r=complianceReport(db,"2026-12-24");
 assert.ok(r.overallScore<100);assert.equal(r.verdict,"action-required");
 assert.ok(r.overdue.some(o=>o.module==="credentials"));
 assert.ok(r.missingEvidence.length>0);assert.ok(r.nextActions.length>0);
 assert.equal(r.modules.milestones.total,2);
});
test("facility filter",()=>{
 const r=complianceReport(db,"2026-12-24","FAC1");
 assert.equal(r.facilityId,"FAC1");assert.equal(r.modules.milestones.total,1);
});
test("CSV export",()=>{
 const csv=complianceReportCsv(complianceReport(db,"2026-12-24"));
 assert.match(csv,/facilityId.*overallScore/);assert.match(csv,/overdue:credentials/);
 assert.ok(csv.endsWith("\n"));
});
test("empty db is compliant 100",()=>{
 const r=complianceReport({},"2026-12-24");
 assert.equal(r.overallScore,100);assert.equal(r.verdict,"compliant");
});
