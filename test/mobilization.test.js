import test from "node:test";import assert from "node:assert/strict";
import {mobilizationPack,mobilizationText} from "../src/mobilization.js";
const checklist={survey:true,notice:true,quantities:true,workplan:true,disposal:true};
const bad={entities:[{id:"1",name:"WA Job",checklist,
  meta:{state:"WA",startDate:"2027-02-01",noticeDate:"2027-01-01",sqft:500}}],
 credentials:[],permits:[]};
test("NO-GO sheet says do not mobilize",()=>{
 const r=mobilizationPack(bad,"2026-12-24");
 assert.equal(r.held,1);assert.match(r.sheets[0].signoff,/DO NOT MOBILIZE/);
 assert.match(mobilizationText(bad,"2026-12-24"),/BLOCKER:.*credential/i);
});
test("GO sheet cleared",()=>{
 const good={...bad,credentials:[{id:"c",name:"Sam",state:"WA",expires:"2028-01-01"}],
  permits:[{id:"p",name:"WA license",expires:"2028-01-01"}]};
 assert.equal(mobilizationPack(good,"2026-12-24").cleared,1);
});
