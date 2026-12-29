import test from "node:test";import assert from "node:assert/strict";
import {pinGapSummaryCsv} from "../src/pin_gap_summary.js";
const db={entities:[
 {id:"1",name:"Bare",meta:{state:"TX",startDate:"2027-01-05"}},
 {id:"3",name:"FiledBare",meta:{state:"TX",startDate:"2027-01-10",noticeDate:"2026-12-20"}},
]};
test("csv: header + ranked rows, pins semicolon-joined in one cell",()=>{
 const lines=pinGapSummaryCsv(db,"2026-12-27").trimEnd().split("\n");
 assert.equal(lines[0],"id,name,state,startDate,inDays,owner,noticeFiled,urgency,missingCount,missingPins");
 assert.equal(lines.length,3);
 assert.match(lines[1],/"FiledBare"/); // filed first, same order as JSON
 assert.match(lines[1],/"21"/);
 assert.match(lines[1],/"air;bond;clearance;/);
 assert.match(lines[2],/"Bare"/);});
test("csv: clean portfolio is header only",()=>{
 const csv=pinGapSummaryCsv({entities:[]},"2026-12-27");
 assert.equal(csv.trimEnd().split("\n").length,1);});
test("csv: formula injection and quotes in names are guarded",()=>{
 const evil={entities:[{id:"9",name:'=HYPERLINK("x")',meta:{state:"TX",startDate:"2027-01-05"}}]};
 const csv=pinGapSummaryCsv(evil,"2026-12-27");
 assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));});
