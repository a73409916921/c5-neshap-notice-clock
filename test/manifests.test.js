import test from "node:test";import assert from "node:assert/strict";
import {validateManifest,manifestStatus,manifestReport,seedManifests} from "../src/manifests.js";
test("manifest validation + overdue/closed status",()=>{
 assert.ok(validateManifest({project:"",shipped:"x"}).errs.length>=2);
 const r=manifestReport(seedManifests("2027-01-04"),"2027-01-04");
 assert.equal(r[0].status,"overdue");assert.ok(r[0].blocker.includes("overdue"));
 assert.equal(r[1].status,"closed");
 assert.equal(manifestStatus({project:"P",shipped:"2027-01-01",returned:null},"2027-01-20").status,"open");
});
import {manifestReminders} from "../src/manifests.js";
test("manifest reminders only overdue/due-soon",()=>{
 const r=manifestReminders(seedManifests("2027-01-04"),"2027-01-04");
 assert.equal(r.length,1);assert.ok(r[0].overdue);
});
