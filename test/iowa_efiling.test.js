import test from "node:test"; import assert from "node:assert";
import { readiness } from "../src/logic.js";
import { RULE_PACKS } from "../src/rules.js";
const base={id:"x",name:"P",checklist:{survey:true,notice:true,quantities:true,workplan:true,disposal:true},records:[]};
const mk=(meta)=>({...base,meta:{kind:"renovation",state:"IA",sqft:500,linearFt:0,startDate:"2027-03-01",noticeDate:null,...meta}});
test("IA pack encodes verified 2027-02-01 electronic-only date (not Jan 1)",()=>{
  assert.equal(RULE_PACKS.IA.electronicOnlyFrom,"2027-02-01");
  assert.match(RULE_PACKS.IA.filingChannelNote,/Electronic-only/);
});
test("IA unfiled notice with deadline after cutoff warns electronic-only",()=>{
  const r=readiness(mk({}),"2027-01-15");
  assert.ok(r.warnings.some(w=>w.includes("Electronic-only filing in IA from 2027-02-01")));
  assert.match(r.facts["Filing channel"],/2027-02-01/);
});
test("IA already-filed notice gets no electronic-only warning; pre-cutoff start neither",()=>{
  assert.ok(!readiness(mk({noticeDate:"2027-02-10"}),"2027-02-11").warnings.some(w=>w.includes("Electronic-only")));
  assert.ok(!readiness(mk({startDate:"2027-01-20"}),"2027-01-01").warnings.some(w=>w.includes("Electronic-only")));
});
test("non-IA packs have no electronicOnlyFrom (no invented mandates)",()=>{
  for(const [c,p] of Object.entries(RULE_PACKS)) if(c!=="IA") assert.equal(p.electronicOnlyFrom,undefined,c);
});
