import {test} from "node:test";
import assert from "node:assert/strict";
import {isRealDate,dataQualityReport} from "../src/data_quality.js";

const clean={entities:[{id:"e1",name:"Alpha School",meta:{state:"TX",sqft:420,linearFt:0,startDate:"2027-01-20",noticeDate:"2027-01-04"},checklist:{notice:true}}],
 milestones:[{id:"m1",project:"Alpha School",due:"2027-01-15"}],
 manifests:[{id:"mf1",project:"Alpha School",shipped:"2027-01-22",returned:"2027-01-29"}],
 air:[{id:"a1",project:"Alpha School",result:0.004}],
 credentials:[{id:"c1",expires:"2027-06-01"}],permits:[{id:"p1",expires:"2027-06-01"}],closeouts:[{id:"co1",project:"Alpha School"}]};

test("isRealDate rejects shape-valid impossible dates",()=>{
 assert.equal(isRealDate("2027-02-28"),true);
 assert.equal(isRealDate("2027-02-30"),false); // passes the create-validator regex
 assert.equal(isRealDate("2027-13-01"),false);
 assert.equal(isRealDate("01/04/2027"),false);
 assert.equal(isRealDate(null),false);
});

test("clean store scores 100 with no issues",()=>{
 const r=dataQualityReport(clean,"2026-12-24");
 assert.equal(r.score,100);assert.equal(r.grade,"clean");assert.deepEqual(r.issues,[]);
 assert.equal(r.counts.records.entities,1);
});

test("impossible dates, notice-after-start, bad quantities are errors",()=>{
 const db={entities:[{id:"e1",name:"Beta",meta:{state:"ZZ",sqft:-5,startDate:"2027-02-30",noticeDate:"2027-03-01"},checklist:{notice:false}}]};
 const r=dataQualityReport(db,"2026-12-24");
 const codes=r.issues.map(i=>i.code);
 assert.ok(codes.includes("impossible-date"));
 assert.ok(codes.includes("bad-quantity"));
 assert.ok(codes.includes("unknown-jurisdiction"));
 assert.ok(codes.includes("notice-unchecked"));
 assert.ok(r.counts.errors>=2);assert.ok(r.score<100);
 assert.ok(r.issues.every(i=>i.fix&&i.message));
});

test("duplicate ids/jobs and orphan project refs are flagged",()=>{
 const db={entities:[
   {id:"e1",name:"Alpha",meta:{state:"TX",sqft:200,startDate:"2027-01-20"},checklist:{}},
   {id:"e1",name:" alpha ",meta:{state:"TX",sqft:200,startDate:"2027-01-20"},checklist:{}}],
  milestones:[{id:"m1",project:"Ghost Job",due:"2027-02-30"}],
  manifests:[{id:"mf1",project:"Alpha",shipped:"2027-01-22",returned:"2027-01-20"}],
  air:[{id:"a1",project:"Alpha",result:"pending"}]};
 const codes=dataQualityReport(db,"2026-12-24").issues.map(i=>i.code);
 for(const c of ["duplicate-id","duplicate-job","orphan-project","impossible-date","returned-before-shipped","bad-result"])
  assert.ok(codes.includes(c),c);
});

test("empty/malformed store is safe and read-only",()=>{
 const db={entities:[null,{name:"No Id",meta:{}}],milestones:"nope"};
 const before=JSON.stringify(db);
 const r=dataQualityReport(db,"2026-12-24");
 assert.equal(JSON.stringify(db),before);
 assert.ok(r.issues.some(i=>i.code==="missing-id"));
 assert.ok(r.issues.some(i=>i.code==="missing-start"));
 assert.match(r.note,/nothing was changed or sent/);
 assert.equal(dataQualityReport({},"2026-12-24").score,100);
});

import {seed} from "../src/seed.js";
import {seedMilestones} from "../src/milestones.js";
import {seedManifests} from "../src/manifests.js";
import {seedCloseouts} from "../src/closeout.js";
import {seedSamples} from "../src/air.js";
import {seedCredentials} from "../src/credentials.js";
import {seedPermits} from "../src/permits.js";
test("shipped seed store is internally consistent (no orphan refs)",()=>{
 const t="2026-12-24";
 const r=dataQualityReport({entities:seed(),milestones:seedMilestones(t),manifests:seedManifests(t),
  closeouts:seedCloseouts(),air:seedSamples(),credentials:seedCredentials(t),permits:seedPermits(t)},t);
 assert.deepEqual(r.issues,[]);assert.equal(r.score,100);
});
