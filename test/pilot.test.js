import test from "node:test";import assert from "node:assert";
import {reminders,revisionInfo,revisionPacket,formPacketHtml,readiness} from "../src/logic.js";
const base={id:"x",name:"Demo",meta:{state:"WA",kind:"demolition",linearFt:310,sqft:0,startDate:"2027-01-20"},checklist:{},records:[]};
test("reminders at T-10/T-5/T-1 working days with overdue state",()=>{
 const r=reminders([base],"2027-01-18");
 assert.equal(r.length,3);assert.deepEqual(r.map(x=>x.label),["T-10 working days","T-5 working days","T-1 working days"]);
 assert.equal(r[0].overdue,true);assert.ok(r[2].when>"2027-01-18");
 assert.equal(reminders([{...base,meta:{...base.meta,noticeDate:"2027-01-01"}}],"2027-01-18").length,0);});
test("revisionInfo triggers at >=20% and on date change",()=>{
 const e={...base,meta:{...base.meta,sqft:600,originalSqft:400,noticeDate:"2027-01-01",originalStartDate:"2027-01-20",startDate:"2027-01-25"}};
 const i=revisionInfo(e);assert.equal(i.sqPct,50);assert.equal(i.quantityTrigger,true);assert.equal(i.dateChanged,true);assert.equal(i.required,true);
 const ok=revisionInfo({...base,meta:{...base.meta,sqft:440,originalSqft:400}});assert.equal(ok.required,false);});
test("revision packet html+txt and MA revision fee",()=>{
 const e={...base,meta:{state:"MA",kind:"renovation",sqft:600,originalSqft:400,startDate:"2027-02-01",noticeDate:"2027-01-05"}};
 assert.match(revisionPacket(e,"2027-01-10",false),/REVISED NOTIFICATION PACKET/);
 assert.match(revisionPacket(e,"2027-01-10",false),/\$35 per revision/);
 assert.match(revisionPacket(e,"2027-01-10",true),/<!doctype html>/);
 assert.match(formPacketHtml(e,"2027-01-10"),/ANF-001/);});
test("date change surfaces in readiness",()=>{
 const e={...base,meta:{...base.meta,noticeDate:"2027-01-01",originalStartDate:"2027-01-20",startDate:"2027-01-27"}};
 const r=readiness(e,"2027-01-10");assert.match(r.facts["Revision required"],/start date changed/);});
