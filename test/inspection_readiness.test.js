import test from "node:test";import assert from "node:assert/strict";
import {inspectionReadiness,readinessChecklist,readinessReminders} from "../src/inspection_readiness.js";
const base={id:"ms-x",project:"SAMPLE",kind:"final-clearance",label:"final-clearance",state:"TX",due:"2026-12-30",done:false};
test("checklist includes common + kind-specific evidence",()=>{
 const ids=readinessChecklist(base).map(i=>i.id);
 assert.ok(ids.includes("notice-copy")&&ids.includes("air-results")&&ids.includes("visual"));
});
test("score, missing evidence steps, verdict",()=>{
 const r=inspectionReadiness({...base,evidenceDone:["notice-copy","permit-copy","crew-credentials","quantities","site-controls","air-results"]},"2026-12-24");
 assert.equal(r.score,86);assert.equal(r.verdict,"nearly-ready");
 assert.ok(r.evidenceSteps[0].includes("visual"));
});
test("overdue alert + reminder",()=>{
 const r=inspectionReadiness({...base,due:"2026-12-20"},"2026-12-24");
 assert.equal(r.verdict,"overdue");assert.ok(r.alerts.some(a=>a.level==="overdue"));
 const rem=readinessReminders([{...base,due:"2026-12-20"}],"2026-12-24");
 assert.equal(rem.length,1);assert.ok(rem[0].overdue);assert.match(rem[0].label,/inspection-readiness/);
});
test("fully ready",()=>{
 const all=readinessChecklist(base).map(i=>i.id);
 const r=inspectionReadiness({...base,evidenceDone:all},"2026-12-24");
 assert.equal(r.score,100);assert.equal(r.ready,true);assert.equal(r.verdict,"ready");
});
