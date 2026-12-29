import test from "node:test";import assert from "node:assert/strict";
import {deadlineCrunch} from "../src/deadline_crunch.js";
const db={entities:[{id:"1",name:"StartOnly",checklist:{},meta:{state:"WA",startDate:"2026-12-28",noticeDate:"2026-12-01",sqft:500}}],
 credentials:[{id:"c1",name:"A",type:"worker",expires:"2026-12-28"},
  {id:"c2",name:"B",type:"worker",expires:"2026-12-28"},
  {id:"c3",name:"C",type:"worker",expires:"2026-12-20"}],
 permits:[{id:"p1",name:"WA license",expires:"2026-12-28"}],manifests:[],milestones:[]};
test("crunch flags day over admin capacity, starts excluded, backlog on today",()=>{
 const r=deadlineCrunch(db,"2026-12-24",{days:7,capacityPerDay:2});
 assert.equal(r.backlog.length,1); // c3 expired before today
 assert.equal(r.rows[0].load,1); // backlog lands today
 const d=r.rows.find(x=>x.date==="2026-12-28");
 assert.equal(d.load,3); // 2 credentials + 1 permit, project start excluded
 assert.equal(d.crunch,true);
 assert.deepEqual(r.crunchDays,[{date:"2026-12-28",load:3,over:1}]);
 assert.match(r.verdict,/crunch/);assert.match(r.note,/hypothesis/);
});
test("within capacity verdict + clamps",()=>{
 const r=deadlineCrunch(db,"2026-12-24",{days:7,capacityPerDay:5});
 assert.equal(r.crunchDays.length,0);assert.match(r.verdict,/No deadline crunch/);
 assert.equal(deadlineCrunch({},"2026-12-24",{days:999,capacityPerDay:0}).days,90);
 assert.equal(deadlineCrunch({},"2026-12-24",{capacityPerDay:0}).capacityPerDay,1);
});
test("empty portfolio",()=>{
 const r=deadlineCrunch({},"2026-12-24");
 assert.equal(r.total,0);assert.equal(r.peakDay,null);
});
