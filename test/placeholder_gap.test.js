import test from "node:test";import assert from "node:assert/strict";
import {placeholderKind,placeholderGapReport} from "../src/placeholder_gap.js";
const db={entities:[
 {id:"1",name:"Tbd",meta:{state:"TX",startDate:"2027-01-05",address:"TBD"}},
 {id:"2",name:"Example",meta:{state:"TX",startDate:"2027-01-03",address:"123 Main St, Anytown, TX 75201"}},
 {id:"3",name:"Real",meta:{state:"TX",startDate:"2027-01-04",address:"4812 Elm St, Dallas, TX 75201"}},
 {id:"4",name:"RealMain",meta:{state:"TX",startDate:"2027-01-04",address:"4812 Main St, Dallas, TX 75201"}},
 {id:"5",name:"UnknownCity",meta:{state:"TX",startDate:"2027-01-04",address:"4812 Elm St, Unknown, TX 75201",noticeDate:"2026-12-20"}},
 {id:"6",name:"Far",meta:{state:"TX",startDate:"2027-03-01",address:"TBA"}},
 {id:"7",name:"Empty",meta:{state:"TX",startDate:"2027-01-04",address:""}},
]};
test("classifies placeholder addresses",()=>{
 assert.equal(placeholderKind("TBD").kind,"placeholderToken");
 assert.equal(placeholderKind("4812 Elm St, Unknown, TX 75201").kind,"placeholderToken");
 assert.equal(placeholderKind("123 Main St, Anytown, TX 75201").kind,"exampleLike");
 assert.equal(placeholderKind("4812 Main St, Dallas, TX 75201").kind,"real");
 assert.equal(placeholderKind("").kind,"none");});
test("flags upcoming placeholder starts only",()=>{
 const r=placeholderGapReport(db,"2026-12-26");
 assert.equal(r.flagged,3);assert.equal(r.placeholderToken,2);assert.equal(r.exampleLike,1);
 assert.equal(r.filed,1);assert.equal(r.rows[0].name,"Example");});
test("clean portfolio verdict",()=>{
 const r=placeholderGapReport({entities:[db.entities[2],db.entities[3]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/real-looking/);});
