import test from "node:test";import assert from "node:assert/strict";
import {gateSnapshot,gateTrend} from "../src/gate_trend.js";
const checklist={survey:true,notice:true,quantities:true,workplan:true,disposal:true};
const bad={entities:[{id:"1",name:"WA Job",checklist,
  meta:{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01",sqft:500}}],
 credentials:[],permits:[]};
const good={...bad,credentials:[{id:"c",name:"Sam",state:"WA",expires:"2028-01-01"}],
 permits:[{id:"p",name:"WA license",expires:"2028-01-01"}]};
test("snapshot counts",()=>{
 assert.equal(gateSnapshot(bad,"2026-12-24").noGo,1);
 assert.equal(gateSnapshot(good,"2026-12-24").go,1);
});
test("trend improving / no prior",()=>{
 const prior=gateSnapshot(bad,"2026-12-17");
 assert.match(gateTrend(good,"2026-12-24",prior).verdict,/Improving/);
 assert.match(gateTrend(good,"2026-12-24",null).verdict,/No prior/);
});
