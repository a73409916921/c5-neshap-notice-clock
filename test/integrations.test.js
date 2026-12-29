import test from "node:test";import assert from "node:assert/strict";
import {exportCsv,importCsv,parseCsv} from "../src/integrations.js";
const ents=[{name:"Depot, Phase 1",meta:{customer:"Acme",state:"WA",startDate:"2027-03-01",sqft:500,linearFt:20,kind:"renovation"}}];
test("csv adapters round-trip generic + formats",()=>{
 for(const f of ["generic","quickbooks","procore","buildertrend"]){
  const out=exportCsv(ents,f);assert.ok(out.includes("Depot"),f);
  const back=importCsv(out,f);assert.equal(back.length,1,f);assert.ok(back[0].name.includes("Depot"),f);
 }
 assert.equal(parseCsv(exportCsv(ents))[0].name,"Depot, Phase 1");
 assert.equal(importCsv(exportCsv(ents))[0].meta.sqft,500);
});
