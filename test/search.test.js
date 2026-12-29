import test from "node:test";import assert from "node:assert/strict";
import {searchAll} from "../src/search.js";
const db={entities:[{id:"e1",name:"Riverside School",state:"WA"}],
 credentials:[{id:"c1",name:"Riverside supervisor card",owner:"Sam"}],
 manifests:[{id:"m1",facility:"Other site"}],permits:[],milestones:[{id:"ms1",title:"Riverside clearance"}],
 closeouts:[],air:[]};
test("finds across collections, case-insensitive",()=>{
 const r=searchAll(db,"riverside");
 assert.equal(r.count,3);
 assert.deepEqual(r.results.map(x=>x.kind),["project","credential","milestone"]);
 assert.ok(r.results[0].matchedFields.includes("name"));
});
test("empty query returns nothing, not everything",()=>{
 assert.equal(searchAll(db,"  ").count,0);
 assert.equal(searchAll(db,"zzz").count,0);
});
test("limit caps and flags truncation",()=>{
 const many={entities:Array.from({length:10},(_,i)=>({id:"e"+i,name:"Match "+i}))};
 const r=searchAll(many,"match",{limit:3});
 assert.equal(r.count,3);assert.equal(r.truncated,true);
});
