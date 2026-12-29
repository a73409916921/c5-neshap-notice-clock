import test from "node:test";import assert from "node:assert/strict";
import {idleExposure} from "../src/idle_exposure.js";
const checklist={survey:true,notice:true,quantities:true,workplan:true,disposal:true};
const base={entities:[{id:"1",name:"WA Job",checklist,
  meta:{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01",sqft:500}}],
 credentials:[],permits:[]};
test("NO-GO exposure = crew x rate x days",()=>{
 const r=idleExposure(base,"2026-12-24",{crewSize:4,dayRate:500,idleDays:2});
 assert.equal(r.rows[0].gate,"NO-GO");assert.equal(r.totalExposure,4000);
 assert.match(r.assumptions.note,/Hypothesis/);
});
test("GO portfolio zero exposure",()=>{
 const ok={...base,credentials:[{id:"c",name:"Sam",state:"WA",expires:"2028-01-01"}],
  permits:[{id:"p",name:"WA license",expires:"2028-01-01"}]};
 assert.equal(idleExposure(ok,"2026-12-24").totalExposure,0);
});
