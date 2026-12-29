import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
const read=p=>fs.readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("a11y static checks: labels, skip link, focus, aria",()=>{
 const s=read("site/index.html");
 for(const t of ['class="skip"','<label>Name','<label>Email','<label>Firm','for="q"','aria-label="State coverage"','aria-live',":focus-visible",'lang="en"'])assert.ok(s.includes(t),t);
 assert.ok(!/<input(?![^>]*aria-label)[^>]*placeholder/.test(s),"no placeholder-only inputs");
});
test("perf: no external render-blocking assets; size budget",()=>{
 for(const f of ["index.html","demo.html","site/index.html","site/ca.html"]){
  const s=read(f);assert.ok(!/(src|href)="https?:\/\/[^"]*\.(css|js)"/.test(s),f+" external asset");
 }
 assert.ok(fs.statSync(new URL("../site/index.html",import.meta.url)).size<90000,"site <90KB");
});
test("security: allowlist + headers + caps in server source",()=>{
 const s=read("src/server.js");
 for(const t of ["ALLOW","content-security-policy","x-frame-options","65536","rateLimited","cache-control"])assert.ok(s.includes(t),t);
 assert.ok(!s.includes('"data/db.json"')||s.includes("DATA_FILE"),"data not allowlisted");
});
