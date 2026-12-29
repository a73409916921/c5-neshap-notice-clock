import test from "node:test";import assert from "node:assert/strict";
import {recordEvent,auditReport,auditCsv} from "../src/audit.js";
test("records and filters",()=>{
 let r=recordEvent([],{type:"entity.created",entityId:"e1",at:"2026-12-24T00:00:00Z"});
 r=recordEvent(r.list,{type:"milestone.created",entityId:"e1",at:"2026-12-24T01:00:00Z"});
 assert.equal(auditReport(r.list).length,2);
 assert.equal(auditReport(r.list,{type:"entity.created"}).length,1);
 assert.equal(auditReport(r.list)[0].type,"milestone.created");
});
test("csv export escapes",()=>{
 const {list}=recordEvent([],{type:"note",detail:'said "hi"',at:"2026-12-24T00:00:00Z"});
 assert.match(auditCsv(list),/said ""hi""/);
});
