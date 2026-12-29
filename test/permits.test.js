import test from "node:test";import assert from "node:assert/strict";
import {validatePermit,permitReport,seedPermits,permitReminders} from "../src/permits.js";
test("permit renewal status",()=>{const r=permitReport(seedPermits("2026-12-22"),"2026-12-22");
 assert.equal(r[0].status,"renew-soon");assert.equal(r[1].status,"ok");
 assert.equal(permitReminders(seedPermits("2026-12-22"),"2026-12-22").length,1);
 assert.ok(validatePermit({}).errs.length>=2);});
