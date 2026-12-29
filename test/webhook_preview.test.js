import test from "node:test";import assert from "node:assert/strict";
import {webhookPreview} from "../src/webhook_preview.js";
const db={entities:[{id:"a",name:"Late",meta:{state:"TX",startDate:"2026-12-20",sqft:200},checklist:{}}]};
test("overdue project in preview at minLevel 2",()=>{const r=webhookPreview(db,"2026-12-24");
 assert.equal(r.count,1);assert.equal(r.events[0].type,"c5.escalation");assert.equal(r.events[0].level,3);});
test("minLevel clamps, empty safe",()=>{assert.equal(webhookPreview({},"2026-12-24",{minLevel:99}).minLevel,3);
 assert.deepEqual(webhookPreview({},"2026-12-24").events,[]);});
test("note says nothing sent",()=>assert.match(webhookPreview(db,"2026-12-24").note,/nothing sent/));
test("preview includes NO-GO gate events",()=>{
 const db={entities:[{id:"1",name:"WA Job",checklist:{},
  meta:{state:"WA",startDate:"2027-02-01",sqft:500}}],credentials:[],permits:[]};
 const r=webhookPreview(db,"2026-12-24");
 assert.ok(r.events.some(e=>e.type==="c5.start_gate.no_go"));
 assert.equal(r.gate.noGo,1);
});
