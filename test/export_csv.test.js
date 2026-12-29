import test from "node:test";import assert from "node:assert/strict";
import {entitiesCsv,exportRows} from "../src/export_csv.js";
const db={entities:[
 {id:"late",name:'Filed "late", Inc',meta:{state:"TX",client:"=SUM(A1:A9)",kind:"renovation",sqft:420,startDate:"2027-01-15",noticeDate:"2027-01-14"},checklist:{}},
 {id:"soon",name:"Soon job",meta:{state:"TX",kind:"renovation",sqft:200,startDate:"2026-12-30"},checklist:{}},
 {id:"nodate",name:"No date",meta:{state:"WA"},checklist:{}}]};
test("rows: status, deadline, worst-first, no-date last",()=>{
 const r=exportRows(db,"2026-12-24");
 assert.equal(r[0].id,"soon");assert.equal(r.at(-1).id,"nodate");
 assert.equal(r.at(-1).status,"no-start-date");assert.equal(r.at(-1).deadline,"");
 const late=r.find(x=>x.id==="late");assert.equal(late.status,"filed-late");
 assert.ok(["overdue","due-soon","unfiled"].includes(r[0].status));
 assert.equal(typeof r[0].slackDays,"number");});
test("csv: header, quoting, formula-injection guard",()=>{
 const csv=entitiesCsv(db,"2026-12-24"),lines=csv.trim().split("\n");
 assert.equal(lines[0],"id,name,state,client,kind,sqft,linearFt,startDate,noticeDate,deadline,slackDays,status");
 assert.equal(lines.length,4);assert.ok(csv.endsWith("\n"));
 assert.match(csv,/"Filed ""late"", Inc"/);assert.match(csv,/"'=SUM\(A1:A9\)"/);});
test("empty safe",()=>{assert.equal(entitiesCsv({},"2026-12-24").trim().split("\n").length,1);
 assert.deepEqual(exportRows(null,"2026-12-24"),[]);});
