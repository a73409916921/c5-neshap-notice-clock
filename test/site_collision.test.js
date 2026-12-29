import test from "node:test";import assert from "node:assert/strict";
import {siteCollisionReport} from "../src/site_collision.js";
const db={entities:[
 {id:"1",name:"Phase A",meta:{address:"100 Main St.",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
 {id:"2",name:"Phase B",meta:{address:"100 main st",startDate:"2027-01-25",noticeDate:"2026-12-21"}},
 {id:"3",name:"Far",meta:{address:"100 Main St",startDate:"2027-06-01"}},
 {id:"4",name:"Other",meta:{address:"9 Oak Ave",startDate:"2027-01-12"}},
 {id:"5",name:"Past",meta:{address:"100 Main St",startDate:"2026-12-01"}},
 {id:"6",name:"NoAddr",meta:{startDate:"2027-01-10"}}]};
test("same normalized address within window flagged, far/past/other excluded",()=>{
 const r=siteCollisionReport(db,"2026-12-25");
 assert.equal(r.flagged,1);assert.equal(r.doubleFiled,1);
 assert.equal(r.rows[0].count,2);assert.equal(r.rows[0].spanDays,15);});
test("narrow window splits cluster",()=>{
 assert.equal(siteCollisionReport(db,"2026-12-25",{days:7}).flagged,0);});
test("empty",()=>{assert.match(siteCollisionReport({entities:[]},"2026-12-25").verdict,/No same-site/);});
