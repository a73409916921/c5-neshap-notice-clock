import test from "node:test";import assert from "node:assert/strict";
import {directionKind,directionGapReport} from "../src/direction_gap.js";
const db={entities:[
 {id:"1",name:"NoDir",meta:{state:"TX",startDate:"2027-01-05",address:"123 Main St, Dallas, TX 75201"}},
 {id:"2",name:"WithDir",meta:{state:"TX",startDate:"2027-01-03",address:"123 N Main St, Dallas, TX 75201"}},
 {id:"3",name:"NonGrid",meta:{state:"TX",startDate:"2027-01-04",address:"123 Zebra St, Dallas, TX 75201"}},
 {id:"4",name:"UnitForm",meta:{state:"TX",startDate:"2027-01-04",address:"123 Main St Ste 400, Dallas, TX 75201"}},
]};
test("classifies pre-directional presence",()=>{
 assert.equal(directionKind("123 Main St, Dallas, TX").kind,"noDirection");
 assert.equal(directionKind("123 N Main St, Dallas, TX").kind,"complete");
 assert.equal(directionKind("123 Zebra St, Dallas, TX").kind,"complete");
 assert.equal(directionKind("123 Main St Ste 400, Dallas, TX").kind,"complete");});
test("flags grid no-direction only, confirm-me",()=>{
 const r=directionGapReport(db,"2026-12-26");
 assert.equal(r.flagged,1);assert.equal(r.rows[0].name,"NoDir");
 assert.match(r.verdict,/confirm-me/);});
test("clean verdict",()=>{
 const r=directionGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/pre-directional/);});
