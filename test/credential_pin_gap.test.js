import test from "node:test";import assert from "node:assert/strict";
import {credentialPinGapReport} from "../src/credential_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoCred",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",credentialNumber:"LIC-123"}},
 {id:"3",name:"FiledNoCred",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing credential, filed first",()=>{
 const r=credentialPinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoCred");
 assert.match(r.verdict,/credential number/);});
test("clean verdict",()=>{
 const r=credentialPinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its credential/);});
test("blank credential still flags",()=>{
 const r=credentialPinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",credentialNumber:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
