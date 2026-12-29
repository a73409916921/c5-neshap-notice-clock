import test from "node:test";import assert from "node:assert";
import {readiness,reminders,formPacket,packet} from "../src/logic.js";
const base={id:"x",name:"P",checklist:{survey:true,notice:true,quantities:true,workplan:true,disposal:true},records:[]};
test("revision alert at >=20% quantity increase, not below",()=>{
 const mk=(sq)=>({...base,meta:{state:"TX",kind:"renovation",sqft:sq,linearFt:0,originalSqft:200,startDate:"2027-03-01",noticeDate:"2027-02-01"}});
 assert.ok(readiness(mk(240),"2027-02-10").blockers.some(b=>b.includes("revised notification")));
 assert.ok(!readiness(mk(230),"2027-02-10").blockers.some(b=>b.includes("revised notification")));
 assert.equal(readiness(mk(240),"2027-02-10").facts["Revision required"],"yes — quantity up ≥20%");});
test("reminders scheduled before deadline, none once filed",()=>{
 const e={...base,meta:{state:"FL",kind:"demolition",sqft:500,startDate:"2027-03-15",noticeDate:null}};
 const r=reminders([e],"2027-02-01");assert.equal(r.length,3);assert.ok(r[0].when<r[2].when);
 assert.equal(reminders([{...e,meta:{...e.meta,noticeDate:"2027-02-20"}}],"2027-02-01").length,0);});
test("state-form packets per jurisdiction",()=>{
 for(const [st,frag] of [["TX","DSHS"],["MA","ANF-001"],["FL","62-257"],["WA","PSCAA"],["CO","CDPHE"]]){
  const e={...base,meta:{state:st,kind:"demolition",sqft:500,startDate:"2027-03-01",noticeDate:null}};
  assert.ok(formPacket(e,"2027-02-01").includes(frag),st);
  assert.ok(packet(e,"2027-02-01","form").includes("Fields to complete"));}});
