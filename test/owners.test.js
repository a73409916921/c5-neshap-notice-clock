import test from "node:test";import assert from "node:assert/strict";
import {ownerReport} from "../src/owners.js";
const db={credentials:[
 {id:"1",name:"Sam",expires:"2027-01-10",owner:"Ops"},
 {id:"2",name:"Wren",expires:"2026-12-20",owner:"Ops"},
 {id:"3",name:"NoOwner",expires:"2027-01-05"},
 {id:"4",name:"Far",expires:"2028-01-01",owner:"Ops"}]};
test("groups by owner, flags unowned, window excludes far",()=>{
 const r=ownerReport(db,"2026-12-24");
 assert.equal(r.owners.length,1);assert.equal(r.owners[0].count,2);
 assert.equal(r.owners[0].expired,1);assert.equal(r.unowned.length,1);
 assert.match(r.verdict,/no owner/);
});
test("all owned verdict",()=>{
 const r=ownerReport({credentials:[db.credentials[0]]},"2026-12-24");
 assert.match(r.verdict,/named owner/);assert.equal(r.unowned.length,0);
});
test("empty window",()=>{
 const r=ownerReport({credentials:[]},"2026-12-24");
 assert.match(r.verdict,/No credentials/);
});
