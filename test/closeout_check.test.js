import test from "node:test";import assert from "node:assert/strict";
import {closeoutCheck} from "../src/closeout_check.js";
const all={"notice-filed":true,"manifest-returned":true,"credentials-valid":true,"final-inspection":true,"records-archived":true};
test("seed-shaped contradiction caught",()=>{
 const db={closeouts:[{id:"1",project:"Clinic",items:all}],
  manifests:[{id:"m",project:"Clinic",shipped:"2026-11-01",returned:null}],
  air:[{id:"a",project:"Clinic",location:"Lobby",result:0.023}]};
 const r=closeoutCheck(db,"2026-12-24");
 assert.equal(r.contradictions,1);assert.equal(r.projects[0].contradictions.length,2);
 assert.match(r.verdict,/evidence disagrees/);
});
test("clean closeout passes",()=>{
 const db={closeouts:[{id:"1",project:"Clinic",items:all}],
  manifests:[{id:"m",project:"Clinic",shipped:"2026-11-01",returned:"2026-11-20"}],
  air:[{id:"a",project:"Clinic",location:"Lobby",result:0.004}]};
 const r=closeoutCheck(db,"2026-12-24");
 assert.equal(r.contradictions,0);assert.match(r.projects[0].verdict,/evidence agrees/);
});
test("unchecked items are progress, not contradiction",()=>{
 const db={closeouts:[{id:"1",project:"Depot",items:{"notice-filed":true}}],
  manifests:[{id:"m",project:"Depot",shipped:"2026-11-01",returned:null}],air:[]};
 const r=closeoutCheck(db,"2026-12-24");
 assert.equal(r.contradictions,0);assert.equal(r.projects[0].verdict,"in progress");
});
