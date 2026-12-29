
import test from "node:test";import assert from "node:assert";
import {spawn} from "node:child_process";import fs from "node:fs";import os from "node:os";import path from "node:path";
const PORT=18100+Math.floor(Math.random()*800);
const data=path.join(os.tmpdir(),"db-"+PORT+".json");
let proc;
test.before(async()=>{proc=spawn("node",["src/server.js"],{env:{...process.env,PORT:String(PORT),DATA_FILE:data},stdio:"ignore"});
 for(let i=0;i<50;i++){try{const r=await fetch("http://localhost:"+PORT+"/api/health");if(r.ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}
 throw new Error("server did not start");});
test.after(()=>{proc.kill();fs.rmSync(data,{force:true});});
const B="http://localhost:"+PORT;
test("health + seeded list",async()=>{assert.ok((await (await fetch(B+"/api/health")).json()).ok);
 const list=await (await fetch(B+"/api/entities")).json();assert.equal(list.length,4);assert.ok(list[0].readiness);});
test("create validates + persists",async()=>{
 assert.equal((await fetch(B+"/api/entities",{method:"POST",headers:{"content-type":"application/json"},body:"{}"})).status,400);
 const r=await fetch(B+"/api/entities",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:"New one",meta:{}})});
 assert.equal(r.status,201);const e=await r.json();
 const got=await (await fetch(B+"/api/entities/"+e.id)).json();assert.equal(got.name,"New one");});
test("checklist patch, record, packet, reset, 404",async()=>{
 const list=await (await fetch(B+"/api/entities")).json();const id=list[0].id;
 const p=await fetch(B+"/api/entities/"+id+"/checklist",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({bogus:true})});
 assert.ok(p.ok);
 const rec=await fetch(B+"/api/entities/"+id+"/records",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({title:"T",note:"N"})});
 assert.equal(rec.status,201);
 assert.ok((await (await fetch(B+"/api/entities/"+id+"/packet?format=md")).text()).includes("packet"));
 assert.equal((await fetch(B+"/api/entities/nope")).status,404);
 assert.equal((await fetch(B+"/data/db.json")).status,403);
 const rs=await (await fetch(B+"/api/reset",{method:"POST"})).json();assert.equal(rs.count,4);});
test("audit covers entity lifecycle and survives reset",async()=>{
 const e=await (await fetch(B+"/api/entities",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:"AuditCo",meta:{}})})).json();
 await fetch(B+"/api/entities/"+e.id+"/checklist",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({survey:true})});
 await fetch(B+"/api/entities/"+e.id+"/records",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({title:"Filed"})});
 await fetch(B+"/api/entities/"+e.id+"/meta",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({state:"TX"})});
 await fetch(B+"/api/entities/"+e.id,{method:"DELETE"});
 await fetch(B+"/api/reset",{method:"POST"});
 const types=(await (await fetch(B+"/api/audit?entityId="+e.id)).json()).map(x=>x.type);
 for(const t of ["entity.created","entity.checklist_updated","entity.record_added","entity.meta_updated","entity.deleted"])assert.ok(types.includes(t),t);
 const all=(await (await fetch(B+"/api/audit")).json()).map(x=>x.type);
 assert.ok(all.includes("workspace.reset"),"reset recorded, prior audit preserved");
});

test("reset reseeds every collection; module routes keep working",async()=>{
 await fetch(B+"/api/reset",{method:"POST"});
 for(const r of ["credentials","manifests","closeouts","air","permits","milestones"]){
  const res=await fetch(B+"/api/"+r);assert.equal(res.status,200,r);
  const list=await res.json();assert.ok(Array.isArray(list)&&list.length>0,r+" seeded");}
 const c=await fetch(B+"/api/credentials",{method:"POST",headers:{"content-type":"application/json"},
  body:JSON.stringify({name:"Post Reset",type:"worker",expires:"2027-06-01",state:"WA"})});
 assert.equal(c.status,201,"create after reset");
 const dash=await (await fetch(B+"/api/dashboard")).json();
 assert.equal(dash.projects,4);});
