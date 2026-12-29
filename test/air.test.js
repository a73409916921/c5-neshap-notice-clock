import test from "node:test";import assert from "node:assert/strict";
import {validateSample,sampleStatus,airReport,seedSamples} from "../src/air.js";
test("air clearance status",()=>{const r=airReport(seedSamples());
 assert.equal(r[0].status,"clear");assert.equal(r[1].status,"above-clearance");
 assert.ok(r[1].blocker.includes("re-clean"));assert.ok(validateSample({}).errs.length>=2);});
import {airReminders} from "../src/air.js";
test("air reminders only above-clearance",()=>assert.equal(airReminders(seedSamples(),"2026-12-22").length,1));
