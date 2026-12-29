import test from "node:test";import assert from "node:assert";
import {planRestore,BACKUP_COLLECTIONS} from "../src/backup.js";

const current={audit:[{type:"x"}],entities:[{id:"old",name:"Old"}],
 milestones:[{id:"m0"}],permits:[{id:"p0"}],air:[{id:"a0"}],
 closeouts:[{id:"c0"}],manifests:[{id:"f0"}],credentials:[{id:"k0"}]};
const full={entities:[{id:"e1",name:"Job One",meta:{state:"TX"},checklist:{notice:true},records:[{title:"Filed"}]}],
 milestones:[{id:"m1",project:"Job One"}],permits:[{id:"p1"}],air:[{id:"a1",result:0.01}],
 closeouts:[{id:"c1"}],manifests:[{id:"f1"}],credentials:[{id:"k1"}],
 audit:[{type:"foreign"}]};

test("full backup round-trip restores every collection, keeps current audit",()=>{
 const r=planRestore(current,structuredClone(full),"2026-12-24");
 assert.deepEqual(r.errs,[]);
 for(const c of BACKUP_COLLECTIONS)assert.equal(r.db[c][0].id,full[c][0].id,c);
 assert.equal(r.db.entities[0].meta.state,"TX");
 assert.deepEqual(r.db.audit,current.audit,"foreign audit not imported");
 assert.deepEqual(r.preserved,[]);
 assert.equal(r.counts.milestones,1);
});

test("entity-only (old) backup preserves other collections instead of wiping them",()=>{
 const r=planRestore(current,{entities:[{name:"Only"}]},"2026-12-24");
 assert.deepEqual(r.errs,[]);
 for(const c of BACKUP_COLLECTIONS)assert.equal(r.db[c],current[c],c+" preserved");
 assert.deepEqual(r.preserved,BACKUP_COLLECTIONS);
 assert.equal(r.db.entities[0].id,"imp0");
});

test("explicit empty array clears that collection only",()=>{
 const r=planRestore(current,{entities:[],milestones:[]},"2026-12-24");
 assert.deepEqual(r.db.milestones,[]);
 assert.equal(r.db.permits,current.permits);
 assert.ok(r.restored.includes("milestones"));
});

test("malformed collection rejects whole restore, no partial db",()=>{
 for(const bad of [{entities:[],permits:"nope"},{entities:[],air:[42]},{entities:[{name:1}]},{nope:1},null,"x"]){
  const r=planRestore(current,bad,"2026-12-24");
  assert.ok(r.errs.length,JSON.stringify(bad));
  assert.equal(r.db,undefined);
 }
});

test("caps and entity sanitization",()=>{
 const many={entities:Array.from({length:600},(_,i)=>({name:"J"+i,meta:"bad",records:"bad"})),
  credentials:Array.from({length:1200},(_,i)=>({id:"k"+i}))};
 const r=planRestore(current,many,"2026-12-24");
 assert.equal(r.db.entities.length,500);
 assert.equal(r.db.credentials.length,1000);
 assert.deepEqual(r.db.entities[0].meta,{});
 assert.deepEqual(r.db.entities[0].records,[]);
 assert.equal(r.db.entities[0].createdAt,"2026-12-24");
});
