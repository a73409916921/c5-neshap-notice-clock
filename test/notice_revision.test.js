import test from "node:test";import assert from "node:assert/strict";
import {noticeRevisionReport} from "../src/notice_revision.js";
test("moved start flagged with shift",()=>{
 const db={entities:[
  {id:"1",name:"Moved",meta:{state:"WA",noticeDate:"2026-12-10",filedStartDate:"2027-01-05",startDate:"2027-01-02"}},
  {id:"2",name:"Steady",meta:{state:"OR",noticeDate:"2026-12-10",filedStartDate:"2027-01-05",startDate:"2027-01-05"}}]};
 const r=noticeRevisionReport(db);
 assert.equal(r.flagged,1);assert.equal(r.rows[0].shiftDays,-3);
 assert.equal(r.rows[0].direction,"earlier");assert.match(r.verdict,/file revisions/);});
test("clean verdict",()=>{
 assert.match(noticeRevisionReport({entities:[]}).verdict,/No moved/);});
