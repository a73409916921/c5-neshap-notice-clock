
import test from "node:test";import assert from "node:assert";
import {readiness,filterEntities,validate,packet,esc} from "../src/logic.js";
import {seed} from "../src/seed.js";
const today=new Date().toISOString().slice(0,10);
test("seed covers ready/at-risk/blocked states",()=>{
 const st=seed().map(e=>readiness(e,today).status);
 assert.ok(st.includes("blocked"),st.join(","));assert.ok(st.some(s=>s!=="blocked"));});
test("filter + search",()=>{assert.ok(filterEntities(seed(),"","blocked",today).every(e=>e.readiness.status==="blocked"));
 assert.equal(filterEntities(seed(),"zzz-no-match","",today).length,0);});
test("validation",()=>{assert.ok(validate({}).length);assert.equal(validate({name:"x"}).length,0);});
test("packet exports + escaping",()=>{const e={...seed()[0],name:"<script>alert(1)</script>"};
 assert.ok(packet(e,today,"html").includes("&lt;script&gt;"));
 assert.ok(packet(e,today,"md").includes("Blockers:"));assert.equal(esc("<a>"),"&lt;a&gt;");});
test("checklist completion improves score",()=>{const e=JSON.parse(JSON.stringify(seed()[1]));
 const before=readiness(e,today).score;for(const k in e.checklist)e.checklist[k]=true;
 assert.ok(readiness(e,today).score>=before);});

import {SIGNATURE_LINES} from "../src/logic.js";
test("packet signature block in txt/md/html/form/revision",()=>{
 const e={name:"SAMPLE",meta:{state:"TX",startDate:"2027-02-01"},checklist:{},records:[]};
 for(const f of ["txt","md","html","form","form-html","revision","revision-txt"]){
  const out=packet(e,"2026-12-24",f);
  assert.ok(out.includes("Signature:"),f);assert.ok(out.includes("Printed name"),f);
 }
 assert.equal(SIGNATURE_LINES.length,3);
});
