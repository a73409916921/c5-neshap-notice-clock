import test from "node:test";import assert from "node:assert/strict";
import {gateActions} from "../src/gate_actions.js";
const checklist={survey:true,notice:true,quantities:true,workplan:true,disposal:true};
const base={entities:[{id:"1",name:"WA Job",checklist,
  meta:{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01",sqft:500}}],
 credentials:[],permits:[]};
test("NO-GO becomes Fix actions",()=>{
 const r=gateActions(base,"2026-12-24");
 assert.equal(r.noGo,1);
 assert.ok(r.actions[0].do.some(x=>/^Fix:.*credential/i.test(x)),JSON.stringify(r.actions));
});
test("GO project has no actions",()=>{
 const ok={...base,credentials:[{id:"c",name:"Sam",state:"WA",expires:"2028-01-01"}],
  permits:[{id:"p",name:"WA license",expires:"2028-01-01"}]};
 const r=gateActions(ok,"2026-12-24");
 assert.equal(r.go,1);assert.equal(r.actions.length,0);
});
