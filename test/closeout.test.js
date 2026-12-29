import test from "node:test";import assert from "node:assert/strict";
import {closeoutStatus,validateCloseout,closeoutReport,seedCloseouts} from "../src/closeout.js";
test("closeout completeness",()=>{
 const r=closeoutReport(seedCloseouts());
 assert.equal(r[0].status,"in-progress");assert.ok(r[0].missing.includes("manifest-returned"));
 assert.equal(r[1].status,"closed");assert.equal(r[1].blocker,null);
 assert.ok(validateCloseout({project:""}).errs.length);
 assert.equal(closeoutStatus("P",{}).status,"open");
});
import {closeoutReminders} from "../src/closeout.js";
test("closeout reminders exclude closed",()=>{
 assert.equal(closeoutReminders(seedCloseouts(),"2026-12-22").length,1);
});
