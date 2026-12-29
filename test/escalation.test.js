import test from "node:test";import assert from "node:assert/strict";
import {escalationReport} from "../src/escalation.js";
test("overdue unfiled escalates to owner",()=>{const db={entities:[
 {id:"a",name:"Late",meta:{state:"TX",startDate:"2026-12-20",sqft:200},checklist:{}}]};
 const r=escalationReport(db,"2026-12-24");assert.equal(r.rows[0].level,3);assert.equal(r.rows[0].owner,"owner");});
test("ready project stays level 0/1",()=>{const full={survey:true,notice:true,quantities:true,workplan:true,disposal:true};
 const db={entities:[{id:"a",name:"Ready",meta:{state:"TX",startDate:"2027-03-01",noticeDate:"2026-12-20",sqft:200},checklist:full}]};
 assert.ok(escalationReport(db,"2026-12-24").rows[0].level<=1);});
test("empty safe",()=>assert.deepEqual(escalationReport({},"2026-12-24").rows,[]));
