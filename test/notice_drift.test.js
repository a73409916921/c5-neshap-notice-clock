import test from "node:test";import assert from "node:assert/strict";
import {noticeDriftReport} from "../src/notice_drift.js";
// today 2026-12-25.
const db={entities:[
 {id:"1",name:"Long Lead",meta:{state:"WA",owner:"Sam",noticeDate:"2026-09-01",startDate:"2027-01-15"}},
 {id:"2",name:"Normal",meta:{state:"OR",noticeDate:"2026-12-10",startDate:"2026-12-29"}},
 {id:"3",name:"Zombie",meta:{state:"CA",noticeDate:"2026-10-01",startDate:"2026-10-20"}},
 {id:"4",name:"Closed Past",meta:{state:"CA",noticeDate:"2026-10-01",startDate:"2026-10-20"}},
 {id:"5",name:"Recent Start",meta:{state:"TX",noticeDate:"2026-12-01",startDate:"2026-12-20"}},
 {id:"6",name:"Unfiled",meta:{state:"TX",startDate:"2027-03-01"}},
 {id:"7",name:"Bad Date",meta:{state:"TX",noticeDate:"2026-02-30",startDate:"2027-03-01"}}],
 closeouts:[{id:"c1",project:"Closed Past",items:{a:true,b:true}},
            {id:"c2",project:"Zombie",items:{a:true,b:false}}]};
test("zombie + long-lead flagged; normal/closed/recent/unfiled/bad excluded",()=>{
 const r=noticeDriftReport(db,"2026-12-25");
 assert.equal(r.flagged,2);assert.equal(r.zombies,1);assert.equal(r.longLead,1);
 assert.equal(r.rows[0].name,"Zombie");assert.equal(r.rows[0].kind,"zombie");
 assert.equal(r.rows[0].daysSinceStart,66);assert.equal(r.rows[0].severity,"stale");
 assert.equal(r.rows[1].name,"Long Lead");assert.equal(r.rows[1].leadDays,136);
 assert.match(r.rows[1].action,/revised notice/);assert.match(r.verdict,/drifted/);});
test("windows are configurable",()=>{
 assert.equal(noticeDriftReport(db,"2026-12-25",{maxLeadDays:200}).longLead,0);
 assert.equal(noticeDriftReport(db,"2026-12-25",{zombieGraceDays:90}).zombies,0);});
test("invalid windows fall back to defaults; clean verdict",()=>{
 const r=noticeDriftReport({entities:[db.entities[1]]},"2026-12-25",{maxLeadDays:"abc",zombieGraceDays:-1});
 assert.equal(r.maxLeadDays,60);assert.equal(r.zombieGraceDays,14);
 assert.equal(r.flagged,0);assert.match(r.verdict,/No drifted/);});
