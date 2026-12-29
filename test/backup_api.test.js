import test from "node:test";import assert from "node:assert";
import {spawn} from "node:child_process";import fs from "node:fs";import os from "node:os";import path from "node:path";
const PORT=19100+Math.floor(Math.random()*800);
const data=path.join(os.tmpdir(),"db-backup-"+PORT+".json");
let proc;
test.before(async()=>{proc=spawn("node",["src/server.js"],{env:{...process.env,PORT:String(PORT),DATA_FILE:data},stdio:"ignore"});
 for(let i=0;i<50;i++){try{const r=await fetch("http://localhost:"+PORT+"/api/health");if(r.ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}
 throw new Error("server did not start");});
test.after(()=>{proc.kill();fs.rmSync(data,{force:true});});
const B="http://localhost:"+PORT;
const post=(p,b)=>fetch(B+p,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});

test("backup >64KB restores over HTTP, every collection round-trips",async()=>{
 const pad="x".repeat(90000); // past the 64KB default body cap
 const backup={entities:[{id:"e1",name:"Big Job",meta:{state:"TX",note:pad},checklist:{},records:[]}],
  milestones:[{id:"m1",project:"Big Job"}],permits:[{id:"p1"}],air:[],closeouts:[],manifests:[],credentials:[{id:"k1"}],
  audit:[{type:"foreign"}]};
 assert.ok(JSON.stringify(backup).length>65536);
 const r=await post("/api/import",backup);
 assert.equal(r.status,200);
 const j=await r.json();
 assert.equal(j.counts.milestones,1);assert.deepEqual(j.preserved,[]);
 const exp=await (await fetch(B+"/api/export")).json();
 assert.equal(exp.entities[0].name,"Big Job");
 assert.equal(exp.milestones[0].id,"m1");
 assert.equal(exp.credentials[0].id,"k1");
 assert.ok(!exp.audit.some(a=>a.type==="foreign"),"foreign audit not imported");
 assert.ok(exp.audit.some(a=>a.type==="workspace.imported"),"restore audited");
});

test("malformed backup rejected whole, live db untouched",async()=>{
 const r=await post("/api/import",{entities:[{name:"Nope"}],permits:"bad"});
 assert.equal(r.status,400);
 const exp=await (await fetch(B+"/api/export")).json();
 assert.equal(exp.entities[0].name,"Big Job","previous restore intact");
 assert.equal(exp.permits[0].id,"p1");
});

test("entity-only old backup preserves other collections over HTTP",async()=>{
 const r=await post("/api/import",{entities:[{name:"Only Job"}]});
 assert.equal(r.status,200);
 const j=await r.json();
 assert.ok(j.preserved.includes("milestones"));
 const exp=await (await fetch(B+"/api/export")).json();
 assert.equal(exp.milestones[0].id,"m1","milestones not wiped/reseeded");
});
