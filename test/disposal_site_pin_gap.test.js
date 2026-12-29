import test from "node:test";import assert from "node:assert/strict";
import {disposalSitePinGapReport} from "../src/disposal_site_pin_gap.js";
const db={entities:[
 {id:"1",name:"NoSite",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"2",name:"Pinned",meta:{state:"TX",startDate:"2027-01-03",disposalSite:"Acme Landfill"}},
 {id:"3",name:"FiledNoSite",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("flags missing site, filed first",()=>{
 const r=disposalSitePinGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.filed,1);
 assert.equal(r.rows[0].name,"FiledNoSite");
 assert.match(r.verdict,/disposal site/);});
test("clean verdict",()=>{
 const r=disposalSitePinGapReport({entities:[db.entities[1]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/records its disposal site/);});
test("blank site still flags",()=>{
 const r=disposalSitePinGapReport({entities:[{id:"9",name:"Blank",meta:{startDate:"2027-01-05",disposalSite:"  "}}]},"2026-12-26");
 assert.equal(r.flagged,1);});
