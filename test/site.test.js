import test from "node:test";import assert from "node:assert/strict";
import {RULE_PACKS} from "../src/rules.js";
import {calcFor,deadlineFor,validateWaitlist,addWaitlist,waitlistCsv} from "../src/site.js";
test("calculator: TX deadline/fee, NY calendar, VA 20d",()=>{
 const tx=calcFor(RULE_PACKS.TX,{startDate:"2027-03-01",sqft:500});
 assert.equal(tx.applies,true);assert.ok(tx.fee>=55);assert.ok(tx.deadline<"2027-03-01");
 assert.equal(deadlineFor(RULE_PACKS.NY,"2027-03-01"),"2027-02-19");
 assert.equal(deadlineFor(RULE_PACKS.VA,"2027-03-01"),"2027-02-09");
 assert.equal(calcFor(RULE_PACKS.TX,{startDate:"2027-03-01",sqft:10}).applies,false);
});
test("waitlist validation/dedupe/csv",()=>{
 assert.ok(validateWaitlist({name:"",email:"bad"}).errs.length>=2);
 const {entry}=validateWaitlist({name:" Sam ",email:"SAM@X.com",firm:"Acme, Inc"});
 assert.equal(entry.email,"sam@x.com");
 let r=addWaitlist([],entry,"2026-12-22");assert.equal(r.added,true);
 r=addWaitlist(r.list,entry,"2026-12-23");assert.equal(r.added,false);assert.equal(r.list.length,1);
 assert.match(waitlistCsv(r.list),/"Acme, Inc"/);
});
test("site files exist with all packs + state pages",async()=>{
 const fs=await import("node:fs");
 const idx=fs.readFileSync(new URL("../site/index.html",import.meta.url),"utf8");
 for(const c of Object.keys(RULE_PACKS))assert.ok(idx.includes('>'+c+"</a>"),c);
 for(const s of ["ca","ny","tx","wa","il"])assert.ok(fs.existsSync(new URL("../site/"+s+".html",import.meta.url)),s);
});
test("all 57 state pages + comparisons + sitemap/robots",async()=>{
 const fs=await import("node:fs");
 for(const c of Object.keys(RULE_PACKS)){
  const h=fs.readFileSync(new URL("../site/"+c.toLowerCase()+".html",import.meta.url),"utf8");
  assert.ok(h.includes("<title>")&&h.includes('name="description"'),c+" meta");
  assert.ok(h.includes(RULE_PACKS[c].citation.split(";")[0].slice(0,12)),c+" citation");
  assert.ok(h.includes("not legal advice"),c+" disclaimer");
 }
 for(const s of ["vs-spreadsheet","vs-generic-suites","vs-specialty"])assert.ok(fs.existsSync(new URL("../site/"+s+".html",import.meta.url)),s);
 const sm=fs.readFileSync(new URL("../site/sitemap.xml",import.meta.url),"utf8");
 assert.equal((sm.match(/<url>/g)||[]).length,62);
 assert.ok(fs.readFileSync(new URL("../site/robots.txt",import.meta.url),"utf8").includes("Sitemap:"));
});
test("landing table links every pack to its state page",async()=>{
 const fs=await import("node:fs");
 const idx=fs.readFileSync(new URL("../site/index.html",import.meta.url),"utf8");
 for(const c of Object.keys(RULE_PACKS))assert.ok(idx.includes('href="/site/'+c.toLowerCase()+'.html"'),c);
});
test("landing has FAQ structured data",async()=>{
 const fs=await import("node:fs");
 const idx=fs.readFileSync(new URL("../site/index.html",import.meta.url),"utf8");
 assert.ok(idx.includes("application/ld+json")&&idx.includes("FAQPage"));
});
test("state pages have breadcrumb nav + schema",async()=>{
 const fs=await import("node:fs");
 for(const c of ["va","tx","ny"]){const h=fs.readFileSync(new URL("../site/"+c+".html",import.meta.url),"utf8");
  assert.ok(h.includes("BreadcrumbList")&&h.includes('aria-label="Breadcrumb"'),c);}
});
test("landing has social meta",async()=>{
 const fs=await import("node:fs");
 const idx=fs.readFileSync(new URL("../site/index.html",import.meta.url),"utf8");
 assert.ok(idx.includes('property="og:title"')&&idx.includes("twitter:card"));
});
test("canonical tags present (placeholder domain)",async()=>{
 const fs=await import("node:fs");
 for(const f of ["index.html","va.html","tx.html"]){const h=fs.readFileSync(new URL("../site/"+f,import.meta.url),"utf8");assert.ok(h.includes('rel="canonical"'),f);}
});
test("favicon present on landing + app",async()=>{
 const fs=await import("node:fs");
 for(const f of ["site/index.html","index.html"])assert.ok(fs.readFileSync(new URL("../"+f,import.meta.url),"utf8").includes('rel="icon"'),f);
});
