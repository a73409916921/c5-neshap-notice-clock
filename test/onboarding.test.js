import test from "node:test";import assert from "node:assert/strict";
import {nextStep,completeStep,skipOnboarding,previewImport,sampleWorkspace,clearSamples,CSV_TEMPLATE} from "../src/onboarding.js";
test("onboarding steps skip/resume",()=>{
 let s={done:[]};assert.equal(nextStep(s),"firm");
 s=completeStep(s,"firm");assert.equal(s.current,"project");
 s=skipOnboarding(s);assert.equal(s.skipped,true);assert.equal(nextStep(s),"project");
 for(const st of ["project","readiness","reminders"])s=completeStep(s,st);
 assert.equal(s.current,"complete");
});
test("csv import valid/malformed/duplicate/empty",()=>{
 assert.equal(previewImport(CSV_TEMPLATE).rows.length,1);
 assert.ok(previewImport("").errors.length);
 assert.ok(previewImport("name,state,startDate\n,XX,soon").errors.length>=1);
 const dup=previewImport(CSV_TEMPLATE+CSV_TEMPLATE.split("\n")[1]+"\n");
 assert.equal(dup.rows.length,1);assert.equal(dup.duplicates,1);
 const ex=previewImport(CSV_TEMPLATE,[{name:"Depot Renovation",meta:{startDate:"2027-03-01"}}]);
 assert.equal(ex.duplicates,1);
});
test("csv import errors name line, column, position, value; all errors per row",()=>{
 const r=previewImport("name,customer,state,startDate,sqft,linearFt,kind\n,Acme,XX,2027-02-30,-5,abc,painting\nGood,Acme,WA,2027-03-01,500,20,renovation\n");
 assert.equal(r.rows.length,1);
 assert.equal(r.errors.length,6); // name,state,startDate,sqft,linearFt,kind — not first-error-only
 assert.match(r.errors[0],/line 2, column "name" \(col 1\)/);
 assert.match(r.errors[1],/column "state" \(col 3\).*got "XX"/);
 assert.match(r.errors[2],/column "startDate" \(col 4\): .*not a real calendar date, got "2027-02-30"/);
 assert.match(r.errors[3],/column "sqft" \(col 5\).*got "-5"/);
 assert.match(r.errors[4],/column "linearFt" \(col 6\).*got "abc"/);
 assert.match(r.errors[5],/column "kind" \(col 7\)/);
});
test("csv import missing required header column reported, nothing imported",()=>{
 const r=previewImport("name,startDate\nDepot,2027-03-01\n");
 assert.equal(r.rows.length,0);
 assert.match(r.errors[0],/header: required column "state" missing/);
});
test("sample workspace WA/NY/CA clearable",()=>{
 const s=sampleWorkspace();assert.deepEqual(s.map(e=>e.meta.state),["WA","NY","CA"]);
 const real={id:"e1",name:"Real",meta:{state:"TX"}};
 assert.deepEqual(clearSamples([...s,real]),[real]);
});
