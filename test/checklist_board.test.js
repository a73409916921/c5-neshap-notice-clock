import test from "node:test";import assert from "node:assert/strict";
import {checklistBoardReport} from "../src/checklist_board.js";
test("missing listed, complete counted",()=>{
 const db={entities:[
  {id:"1",name:"Partial",meta:{state:"WA",startDate:"2027-01-05"},checklist:{survey:true}},
  {id:"2",name:"Full",meta:{state:"OR",startDate:"2027-01-03"},
   checklist:{survey:true,notice:true,quantities:true,workplan:true,disposal:true}}]};
 const r=checklistBoardReport(db,"2026-12-24");
 assert.equal(r.complete,1);assert.equal(r.rows[0].name,"Partial");
 assert.equal(r.rows[0].missing.length,4);});
test("empty window",()=>{
 assert.match(checklistBoardReport({entities:[]},"2026-12-24").verdict,/No upcoming/);});
