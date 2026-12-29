import test from "node:test";import assert from "node:assert";
import {reminders,readiness} from "../src/logic.js";
const ent=(state,startDate)=>({id:"x",name:"Demo",meta:{state,kind:"renovation",sqft:500,linearFt:0,startDate},checklist:{},records:[]});
test("VA 20-calendar-day pack: reminders on calendar clock, deadline matches readiness",()=>{
 const e=ent("VA","2027-02-01"),r=reminders([e],"2027-01-01");
 assert.deepEqual(r.map(x=>x.label),["T-20 calendar days","T-10 calendar days","T-1 calendar days"]);
 assert.deepEqual(r.map(x=>x.when),["2027-01-12","2027-01-22","2027-01-31"]);
 assert.equal(r[0].deadline,readiness(e,"2027-01-01").facts["Notice deadline"]);});
test("10-calendar-day pack (CT): weekend days count, deadline matches readiness",()=>{
 const e=ent("CT","2027-02-01"),r=reminders([e],"2027-01-01"); // 2027-02-01 is Monday
 assert.deepEqual(r.map(x=>x.when),["2027-01-22","2027-01-27","2027-01-31"]);
 assert.equal(r[0].deadline,readiness(e,"2027-01-01").facts["Notice deadline"]);});
test("working-day pack unchanged (WA T-10/T-5/T-1 working)",()=>{
 const r=reminders([ent("WA","2027-02-01")],"2027-01-01");
 assert.deepEqual(r.map(x=>x.label),["T-10 working days","T-5 working days","T-1 working days"]);
 assert.equal(r[0].when,r[0].deadline);});
