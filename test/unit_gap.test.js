import test from "node:test";import assert from "node:assert/strict";
import {unitKind,unitGapReport} from "../src/unit_gap.js";
const db={entities:[
 {id:"1",name:"SuiteNoNum",meta:{state:"TX",startDate:"2027-01-05",address:"123 Elm St Suite, Dallas, TX 75201"}},
 {id:"2",name:"HashOnly",meta:{state:"TX",startDate:"2027-01-03",address:"123 Elm St #, Dallas, TX 75201"}},
 {id:"3",name:"Complete",meta:{state:"TX",startDate:"2027-01-04",address:"123 Elm St Ste 400, Dallas, TX 75201"}},
 {id:"4",name:"NoUnit",meta:{state:"TX",startDate:"2027-01-04",address:"123 Elm St, Dallas, TX 75201"}},
 {id:"5",name:"HashUnit",meta:{state:"TX",startDate:"2027-01-04",address:"123 Elm St #4B, Dallas, TX 75201"}},
]};
test("classifies unit designators",()=>{
 assert.equal(unitKind("123 Elm St Suite, Dallas, TX").kind,"suiteNoNumber");
 assert.equal(unitKind("123 Elm St #, Dallas, TX").kind,"hashOnly");
 assert.equal(unitKind("123 Elm St Ste 400, Dallas, TX").kind,"complete");
 assert.equal(unitKind("123 Elm St, Dallas, TX").kind,"complete");});
test("flags upcoming unit gaps only",()=>{
 const r=unitGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.suiteNoNumber,1);assert.equal(r.hashOnly,1);
 assert.equal(r.rows[0].name,"HashOnly");});
test("clean verdict",()=>{
 const r=unitGapReport({entities:[db.entities[2]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/unit number/);});
