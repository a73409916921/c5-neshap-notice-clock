import test from "node:test";import assert from "node:assert";
import {validate} from "../src/logic.js";
import {validateCredential} from "../src/credentials.js";
import {validateManifest} from "../src/manifests.js";
import {validatePermit} from "../src/permits.js";
import {validateMilestone} from "../src/milestones.js";
import {deadlineFor} from "../src/site.js";
import {packFor} from "../src/rules.js";

// Impossible dates used to pass the YYYY-MM-DD shape check, then Date
// rollover silently shifted every deadline/expiry computed from them
// (2026-02-30 -> Mar 2). Every write validator must reject them.
const BAD=["2026-02-30","2027-02-29","2026-13-01","2026-00-10","2026-04-31"];
const GOOD="2028-02-29"; // leap day is real

test("entity validate rejects impossible meta dates, accepts leap day",()=>{
 for(const d of BAD){
  assert.ok(validate({name:"x",meta:{startDate:d}}).length,d);
  assert.ok(validate({name:"x",meta:{noticeDate:d}}).length,d);
 }
 assert.equal(validate({name:"x",meta:{startDate:GOOD,noticeDate:"2028-02-01"}}).length,0);
 assert.equal(validate({name:"x",meta:{startDate:""}}).length,0);
});

test("credential/manifest/permit/milestone validators reject impossible dates",()=>{
 for(const d of BAD){
  assert.ok(validateCredential({name:"Sam",type:"worker",expires:d}).errs.length,d);
  assert.ok(validateManifest({project:"P",shipped:d}).errs.length,d);
  assert.ok(validateManifest({project:"P",shipped:"2027-01-01",returned:d}).errs.length,d);
  assert.ok(validatePermit({name:"License",expires:d}).errs.length,d);
  assert.ok(validateMilestone({project:"P",kind:"custom",due:d}).errs.length,d);
  assert.ok(validateMilestone({project:"P",kind:"custom",startDate:d,offsetDays:5}).errs.length,d);
 }
 assert.equal(validateCredential({name:"Sam",type:"worker",expires:GOOD}).errs.length,0);
 assert.equal(validateManifest({project:"P",shipped:GOOD,returned:"2028-03-01"}).errs.length,0);
 assert.equal(validatePermit({name:"License",expires:GOOD}).errs.length,0);
 const ms=validateMilestone({project:"P",kind:"custom",due:GOOD});
 assert.equal(ms.errs.length,0);assert.equal(ms.entry.due,GOOD);
});

test("site calculator returns no deadline for an impossible start date",()=>{
 const pack=packFor("WA");
 for(const d of BAD)assert.equal(deadlineFor(pack,d),null,d);
 assert.ok(deadlineFor(pack,GOOD));
});
