import test from "node:test";import assert from "node:assert/strict";
import {buildCalendar,calendarEvents,escIcs,foldLine} from "../src/ical.js";
const ent=(id,meta)=>({id,name:"Proj, "+id+"; wing\nA",meta,checklist:{},records:[]});
test("ics escaping and 75-octet folding",()=>{
 assert.equal(escIcs("a,b;c\\d\ne"),"a\\,b\\;c\\\\d\\ne");
 const folded=foldLine("SUMMARY:"+"é".repeat(60));
 for(const l of folded.split("\r\n"))assert.ok(new TextEncoder().encode(l).length<=75,l);
 assert.ok(folded.includes("\r\n "));});
test("unfiled entity becomes deadline event; filed excluded",()=>{
 const db={entities:[ent("e1",{state:"TX",startDate:"2027-02-01",sqft:500,kind:"renovation"}),
  ent("e2",{state:"TX",startDate:"2027-02-01",noticeDate:"2027-01-05",sqft:500})],milestones:[]};
 const ev=calendarEvents(db,"2026-12-24");assert.equal(ev.length,1);
 assert.match(ev[0].uid,/notice-e1@/);assert.ok(ev[0].date<"2027-02-01");
 const ics=buildCalendar(db,"2026-12-24","20261224T000000Z");
 assert.ok(ics.includes("DTSTART;VALUE=DATE:"+ev[0].date.replaceAll("-","")));
 assert.ok(ics.includes("TRIGGER:-P3D")&&ics.includes("TRIGGER:-P1D"));
 assert.ok(ics.includes("Proj\\, e1\\; wing\\nA"));assert.ok(ics.endsWith("\r\n"));});
test("open milestones included, done/undated excluded",()=>{
 const db={entities:[],milestones:[
  {id:"m1",project:"School",kind:"closeout",label:"closeout",due:"2027-03-01",done:false},
  {id:"m2",project:"School",kind:"closeout",label:"closeout",due:"2027-03-02",done:true},
  {id:"m3",project:"School",kind:"custom",label:"custom",due:null,done:false}]};
 const ev=calendarEvents(db,"2026-12-24");assert.equal(ev.length,1);assert.equal(ev[0].date,"2027-03-01");});
test("empty calendar is still valid",()=>{
 const ics=buildCalendar({entities:[],milestones:[]},"2026-12-24","20261224T000000Z");
 assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));assert.ok(!ics.includes("VEVENT"));
 assert.ok(ics.trimEnd().endsWith("END:VCALENDAR"));});
test("credential/permit expiries and unreturned manifests exported; returned/invalid excluded",()=>{
 const db={entities:[],milestones:[],
  credentials:[{id:"c1",name:"Sam Supervisor",type:"contractor-supervisor",expires:"2027-01-10",state:"WA",owner:"Ops"},
   {id:"c2",name:"Bad Date",type:"worker",expires:"2027-02-30"}],
  permits:[{id:"p1",name:"WA contractor license",agency:"WA L&I",expires:"2027-01-05"}],
  manifests:[{id:"mf1",project:"Depot demo",shipped:"2026-12-01",facility:"Landfill",returned:null},
   {id:"mf2",project:"Clinic",shipped:"2026-12-01",facility:"Transfer",returned:"2026-12-20"},
   {id:"mf3",project:"Broken",shipped:"2026-13-01",returned:null}]};
 const ev=calendarEvents(db,"2026-12-24");
 assert.deepEqual(ev.map(e=>e.uid.split("@")[0]),["manifest-mf1","permit-p1","credential-c1"]);
 assert.equal(ev[0].date,"2027-01-05"); // shipped + 35d, same clock as manifestReport/timeline
 assert.match(ev[2].summary,/Sam Supervisor/);assert.match(ev[2].description,/owner Ops/);
 const ics=buildCalendar(db,"2026-12-24","20261224T000000Z");
 assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,3);
 assert.ok(!ics.includes("Clinic")&&!ics.includes("Bad Date"));});
test("impossible milestone date excluded, not rolled over",()=>{
 const db={entities:[],milestones:[{id:"m9",project:"School",kind:"custom",label:"custom",due:"2027-02-30",done:false}]};
 assert.equal(calendarEvents(db,"2026-12-24").length,0);});
