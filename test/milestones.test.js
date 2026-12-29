import test from "node:test";import assert from "node:assert/strict";
import {validateMilestone,resolveMilestone,milestoneStatus,milestoneReport,addDays,seedMilestones} from "../src/milestones.js";
test("start-notice derives from verified TX pack",()=>{
 const r=resolveMilestone({project:"P",kind:"start-notice",label:"n",state:"TX",startDate:"2026-12-28"});
 assert.equal(r.source,"rule-pack");assert.ok(r.citation);assert.ok(r.due<"2026-12-28");});
test("unknown state falls back user-defined",()=>{
 const r=resolveMilestone({project:"P",kind:"start-notice",label:"n",state:"ZZ",startDate:"2026-12-28",due:"2026-12-10"});
 assert.equal(r.source,"user-defined");});
test("custom working-day offset skips weekend",()=>{
 assert.equal(addDays("2026-12-24",1,"working"),"2026-12-25"); // Thu->Fri
 assert.equal(addDays("2026-12-25",1,"working"),"2026-12-28");}); // Fri->Mon
test("validation rejects bad kind/date",()=>{
 assert.ok(validateMilestone({project:"P",kind:"bogus",due:"2026-01-01"}).errs.length);
 assert.ok(validateMilestone({project:"P",kind:"custom",due:"soon"}).errs.length);
 assert.equal(validateMilestone({project:"P",kind:"custom",startDate:"2026-01-01",offsetDays:3}).errs.length,0);});
test("status overdue/done/report sorted + seeds",()=>{
 const list=seedMilestones("2026-12-24");const rep=milestoneReport(list,"2026-12-24");
 assert.equal(rep[0].status,"overdue");
 assert.equal(milestoneStatus({...list[3],done:true},"2026-12-24").status,"done");});
