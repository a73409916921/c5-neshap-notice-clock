import test from "node:test";import assert from "node:assert/strict";
import {startGate} from "../src/start_gate.js";
const checklist={survey:true,notice:true,quantities:true,workplan:true,disposal:true};
const base={entities:[{id:"1",name:"WA Job",checklist,
  meta:{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01",sqft:500}}],
 credentials:[{id:"c",name:"Sam",state:"WA",expires:"2028-01-01"}],
 permits:[{id:"p",name:"WA contractor license",expires:"2028-01-01"}]};
test("clean project GO",()=>{
 const r=startGate(base,"2026-12-24");
 assert.equal(r.projects[0].gate,"GO",JSON.stringify(r.projects[0]));
});
test("uncovered credential NO-GO",()=>{
 const r=startGate({...base,credentials:[]},"2026-12-24");
 assert.equal(r.projects[0].gate,"NO-GO");
 assert.ok(r.projects[0].noGo.some(x=>/credential/i.test(x)));
});
test("expired permit NO-GO, missing permit risk",()=>{
 const expired=startGate({...base,permits:[{id:"p",name:"WA license",expires:"2027-01-01"}]},"2026-12-24");
 assert.equal(expired.projects[0].gate,"NO-GO");
 const missing=startGate({...base,permits:[]},"2026-12-24");
 assert.equal(missing.projects[0].gate,"GO-WITH-RISK");
});
test("past projects excluded",()=>{
 const r=startGate({entities:[{id:"x",name:"Past",checklist,meta:{state:"WA",startDate:"2026-01-01"}}]},"2026-12-24");
 assert.equal(r.projects.length,0);
});
import {startGateCsv} from "../src/start_gate.js";
test("csv export",()=>{
 const csv=startGateCsv(base,"2026-12-24");
 assert.match(csv,/^project,state,start,gate/);
 assert.match(csv,/"WA Job","WA","2027-02-01","GO"/);
});
