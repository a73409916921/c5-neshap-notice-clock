import test from "node:test";import assert from "node:assert/strict";
import {compliancePortfolio,facilityIds} from "../src/compliance_portfolio.js";
const db={milestones:[
 {id:"m1",project:"FAC1",kind:"final-clearance",label:"final-clearance",state:"TX",due:"2026-12-20",done:false,evidenceDone:[]},
 {id:"m2",project:"FAC1",kind:"pre-inspection",label:"pre-inspection",state:"TX",due:"2027-01-10",done:false},
 {id:"m3",project:"FAC2",kind:"closeout",label:"closeout",state:"WA",due:"2027-02-01",done:false,evidenceDone:["notice-copy","permit-copy","crew-credentials","quantities","site-controls","records-archive"]}],
 credentials:[{id:"c1",name:"Sam",type:"worker",expires:"2027-06-01",state:"TX"}]};
test("facility ids + portfolio rows sorted worst first",()=>{
 assert.deepEqual(facilityIds(db),["FAC1","FAC2"]);
 const p=compliancePortfolio(db,"2026-12-24");
 assert.equal(p.facilityCount,2);assert.equal(p.facilities[0].facilityId,"FAC1");
 assert.ok(p.facilities[0].overdueCount>0);assert.equal(p.facilities[0].badge,"red");
 assert.ok(p.facilities[0].missingEvidenceCount>0);
});
test("next inspection date",()=>{
 const p=compliancePortfolio(db,"2026-12-24");
 assert.equal(p.facilities.find(f=>f.facilityId==="FAC1").nextInspectionDate,"2027-01-10");
});
test("empty portfolio",()=>{
 const p=compliancePortfolio({},"2026-12-24");
 assert.equal(p.facilityCount,0);assert.equal(p.avgScore,100);
});
