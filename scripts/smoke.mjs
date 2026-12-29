// HTTP smoke: node scripts/smoke.mjs [base]  (server must be running)
const base=process.argv[2]||"http://localhost:8000";
let fail=0;const chk=async(path,want,method="GET",body)=>{const r=await fetch(base+path,{method,headers:{"content-type":"application/json"},body:body?JSON.stringify(body):undefined});const ok=r.status===want;if(!ok)fail++;console.log(ok?"OK":"FAIL",method,path,r.status,"want",want);return r;};
for(const p of ["/","/demo.html","/site/","/site/ca.html","/site/ny.html","/site/tx.html","/site/wa.html","/site/il.html","/api/health","/api/reminders","/api/waitlist.csv"])await chk(p,200);
await chk("/api/waitlist",201,"POST",{name:"Smoke",email:"smoke@example.com",firm:"Test"});
await chk("/api/waitlist",200,"POST",{name:"Smoke",email:"smoke@example.com"});
await chk("/api/waitlist",400,"POST",{name:"",email:"bad"});
for(const p of ["/data/db.json","/data/waitlist.json","/src/server.js","/src/rules.js","/test/site.test.js","/../MEMORY.md"])await chk(p,403);
const h=await (await fetch(base+"/site/")).headers;
for(const k of ["content-security-policy","x-content-type-options","x-frame-options","cache-control"])console.log(h.get(k)?"OK":"FAIL","header",k),h.get(k)||fail++;
process.exit(fail?1:0);
