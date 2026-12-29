import test from "node:test";import assert from "node:assert/strict";
import {timelineReport} from "../src/timeline.js";
const db={entities:[{id:"a",name:"Soon",meta:{state:"TX",startDate:"2027-01-05"}}],
 milestones:[{id:"m1",project:"Soon",kind:"permit-obtained",label:"permit",due:"2026-12-26",done:false},
             {id:"m2",project:"Soon",kind:"closeout",label:"done-one",due:"2026-12-25",done:true},
             {id:"m3",project:"Soon",kind:"custom",label:"late",due:"2026-12-20",done:false}],
 credentials:[{id:"c1",name:"Sam",type:"worker",expires:"2026-12-27",owner:"Ops"}],
 permits:[{id:"p1",name:"WA license",expires:"2027-03-01"}],
 manifests:[{id:"mf1",project:"Soon",shipped:"2026-12-01",returned:null},
            {id:"mf2",project:"Old",shipped:"2026-11-01",returned:"2026-11-20"}]};
test("merges kinds by day, overdue bucket, done/returned excluded",()=>{
 const r=timelineReport(db,"2026-12-24",{days:7});
 assert.equal(r.rows.length,7);assert.equal(r.end,"2026-12-30");
 assert.ok(r.overdue.some(i=>i.kind==="milestone"&&i.date==="2026-12-20"));
 assert.ok(!JSON.stringify(r).includes("done-one"));
 assert.ok(!JSON.stringify(r).includes('"Old"'));
 const d26=r.rows.find(x=>x.date==="2026-12-26");
 assert.ok(d26.items.some(i=>i.kind==="milestone"));
 assert.ok(r.rows.find(x=>x.date==="2026-12-27").items.some(i=>i.kind==="credential-expiry"&&i.label.includes("owner Ops")));
 assert.equal(r.countsByKind["permit-expiry"],undefined); // outside window+overdue
 assert.ok(r.verdict.includes("overdue"));});
test("notice deadline + start appear; days clamp",()=>{
 const r=timelineReport(db,"2026-12-24",{days:999});
 assert.equal(r.days,90);
 assert.ok(r.rows.some(x=>x.items.some(i=>i.kind==="project-start"&&x.date==="2027-01-05")));
 assert.ok([...r.overdue,...r.rows.flatMap(x=>x.items)].some(i=>i.kind==="notice-deadline"));
 assert.equal(timelineReport(db,"2026-12-24",{days:0}).days,1);});
test("empty safe, invalid dates skipped",()=>{
 const r=timelineReport({entities:[{id:"x",name:"Bad",meta:{startDate:"2027-02-30"}}],credentials:[{id:"c",name:"B",type:"worker",expires:"nope"}]},"2026-12-24");
 assert.equal(r.overdueCount,0);assert.equal(r.inWindow,0);assert.equal(r.busiestDay,null);});
