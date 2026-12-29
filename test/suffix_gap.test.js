import test from "node:test";import assert from "node:assert/strict";
import {suffixKind,suffixGapReport} from "../src/suffix_gap.js";
const db={entities:[
 {id:"1",name:"NoSuffix",meta:{state:"TX",startDate:"2027-01-05",address:"123 Elm, Dallas, TX 75201"}},
 {id:"2",name:"Complete",meta:{state:"TX",startDate:"2027-01-03",address:"123 Elm St, Dallas, TX 75201"}},
 {id:"3",name:"UnitForm",meta:{state:"TX",startDate:"2027-01-04",address:"123 Elm Ste 400, Dallas, TX 75201"}},
 {id:"4",name:"NoNumber",meta:{state:"TX",startDate:"2027-01-04",address:"Elm, Dallas, TX 75201"}},
]};
test("classifies suffix presence",()=>{
 assert.equal(suffixKind("123 Elm, Dallas, TX").kind,"noSuffix");
 assert.equal(suffixKind("123 Elm St, Dallas, TX").kind,"complete");
 assert.equal(suffixKind("123 Elm Ste 400, Dallas, TX").kind,"complete");
 assert.equal(suffixKind("Elm, Dallas, TX").kind,"complete");});
test("flags no-suffix only, confirm-me",()=>{
 const r=suffixGapReport(db,"2026-12-26");
 assert.equal(r.flagged,1);assert.equal(r.rows[0].name,"NoSuffix");
 assert.match(r.verdict,/confirm-me/);});
test("clean verdict",()=>{
 const r=suffixGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/suffix type/);});
