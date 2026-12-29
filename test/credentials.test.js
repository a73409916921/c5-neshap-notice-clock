import test from "node:test";import assert from "node:assert/strict";
import {validateCredential,credentialStatus,credentialReport,seedCredentials} from "../src/credentials.js";
test("credential validation + expiry status",()=>{
 assert.ok(validateCredential({name:"",type:"x",expires:"soon"}).errs.length>=3);
 const {entry,errs}=validateCredential({name:" Sam ",type:"worker",expires:"2027-01-10",state:"wa"});
 assert.equal(errs.length,0);assert.equal(entry.state,"WA");
 assert.equal(credentialStatus(entry,"2027-01-01").status,"expiring");
 assert.equal(credentialStatus(entry,"2027-02-01").status,"expired");
 assert.ok(credentialStatus(entry,"2027-02-01").blocker.includes("expired"));
 assert.equal(credentialStatus(entry,"2026-01-01").status,"ok");
});
test("seed credentials sorted report with one expired one expiring",()=>{
 const r=credentialReport(seedCredentials("2027-01-04"),"2027-01-04");
 assert.equal(r[0].status,"expired");assert.equal(r[1].status,"expiring");assert.equal(r[2].status,"ok");
});
import {credentialReminders} from "../src/credentials.js";
test("credential reminders merge shape",()=>{
 const r=credentialReminders(seedCredentials("2027-01-04"),"2027-01-04");
 assert.equal(r.length,2);assert.ok(r[0].overdue);assert.ok(r[0].label.includes("expired"));
});

test("credential owner field + reminder owner",()=>{
 const {entry,errs}=validateCredential({name:"Sam",type:"worker",expires:"2027-01-10",owner:" Ops Mgr "});
 assert.equal(errs.length,0);assert.equal(entry.owner,"Ops Mgr");
 assert.ok(validateCredential({name:"Sam",type:"worker",expires:"2027-01-10",owner:"x".repeat(121)}).errs.some(e=>e.includes("owner")));
 const r=credentialReminders([{id:"c1",...entry}],"2027-01-04");
 assert.equal(r[0].owner,"Ops Mgr");assert.ok(r[0].label.includes("owner: Ops Mgr"));
 const r2=credentialReminders([{id:"c2",name:"Jo",type:"worker",expires:"2027-01-10",state:"WA"}],"2027-01-04");
 assert.ok(r2[0].label.includes("owner: unassigned"));
});
