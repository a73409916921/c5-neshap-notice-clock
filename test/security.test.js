import test from "node:test";import assert from "node:assert";
import {validate,packet} from "../src/logic.js";
import {spawn} from "node:child_process";import fs from "node:fs";import os from "node:os";import path from "node:path";
test("validation rejects bad dates, negative quantities, overlong names",()=>{
 assert.ok(validate({name:"x",meta:{startDate:"03/01/2027"}}).length);
 assert.ok(validate({name:"x",meta:{sqft:-5}}).length);
 assert.ok(validate({name:"x".repeat(201)}).length);
 assert.equal(validate({name:"x",meta:{startDate:"2027-03-01",sqft:10}}).length,0);});
test("packet escapes script in every field",()=>{
 const e={id:"1",name:"<script>alert(1)</script>",meta:{state:"TX",kind:"demolition",startDate:"2027-03-01"},
  checklist:{},records:[{title:"<img onerror=x>",note:"<b>n</b>"}]};
 const html=packet(e,"2027-02-01","html");
 assert.ok(!html.includes("<script>alert"));assert.ok(html.includes("&lt;script&gt;"));assert.ok(!html.includes("<img onerror"));});
const PORT=18400+Math.floor(Math.random()*400),data=path.join(os.tmpdir(),"sec-"+PORT+".json");let proc;
test.before(async()=>{proc=spawn("node",["src/server.js"],{env:{...process.env,PORT:String(PORT),DATA_FILE:data},stdio:"ignore"});
 for(let i=0;i<50;i++){try{if((await fetch("http://localhost:"+PORT+"/api/health")).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw new Error("no server");});
test.after(()=>{proc.kill();fs.rmSync(data,{force:true});});
const B="http://localhost:"+PORT;
test("export/import round-trip + invalid import rejected",async()=>{
 const exp=await (await fetch(B+"/api/export")).json();assert.equal(exp.entities.length,4);
 assert.equal((await fetch(B+"/api/import",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({nope:1})})).status,400);
 const imp=await (await fetch(B+"/api/import",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(exp)})).json();
 assert.equal(imp.count,4);});
test("traversal, data file, oversized body, security headers",async()=>{
 assert.equal((await fetch(B+"/src/server.js")).status,403);
 assert.equal((await fetch(B+"/data/db.json")).status,403);
 const big=await fetch(B+"/api/entities",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:"x".repeat(70000)})});
 assert.ok([400,413].includes(big.status));
 const h=await fetch(B+"/");assert.equal(h.headers.get("x-content-type-options"),"nosniff");
 assert.ok(h.headers.get("content-security-policy"));});
