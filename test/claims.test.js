import test from "node:test";import assert from "node:assert/strict";
import fs from "node:fs";
import {apiIndex} from "../src/api_index.js";
const read=f=>fs.readFileSync(new URL("../"+f,import.meta.url),"utf8");
const BANNED=[/only computed clock/i,/only notice clock(?!;)/i,/none publishes per-state/i,/no competitor/i,/sole (tool|clock|engine)/i,/wins on deadline correctness/i,/nobody above publishes/i];
test("prospect comparison pages carry no only-clock claims (Fieldproxy verified 2026-12-27)",()=>{
 for(const s of ["vs-spreadsheet","vs-generic-suites","vs-specialty"]){
  const h=read("site/"+s+".html");
  for(const b of BANNED)assert.ok(!b.test(h),s+" banned claim "+b);
 }
});
test("vs-specialty names Fieldproxy guided blocking and the depth/self-serve wedge",()=>{
 const h=read("site/vs-specialty.html");
 assert.ok(h.includes("Fieldproxy")&&h.includes("dispatch-blocking"));
 assert.ok(h.includes("not the only notice clock"));
 assert.ok(h.includes("57 sourced jurisdiction packs")&&h.includes("self-serve"));
 assert.ok(h.includes("no customers yet"));
});
test("TradesBinder named honestly; no blanket pack-verification claim (2026-12-29)",()=>{
 const comp=read("docs/COMPETITORS.md"),pr=read("docs/PRICING.md"),g=read("docs/GTM_WEDGE.md"),vs=read("site/vs-specialty.html");
 for(const [n,d] of [["COMPETITORS",comp],["PRICING",pr],["GTM_WEDGE",g],["vs-specialty",vs]]){
  assert.ok(d.includes("TradesBinder"),n+" names TradesBinder");
  assert.ok(d.includes("$9")&&d.includes("$49"),n+" carries TradesBinder $9-$49 anchor");
  assert.ok(!/57 (packs? )?(primary[- ]verified|content[- ]verified)/i.test(d),n+" no blanket 57-pack verification claim");
  for(const b of BANNED)assert.ok(!b.test(d),n+" banned claim "+b);
 }
 assert.ok(comp.includes("no 57 state/local")||comp.includes("Not shown on pages read"));
 assert.ok(vs.includes("host tier only")&&vs.includes("24/57 dated content-verified"));
 assert.ok(/hypothes/i.test(pr)&&/zero customer/i.test(pr));
});
test("COMPETITORS.md records Fieldproxy and retires the only-clock wedge",()=>{
 const d=read("docs/COMPETITORS.md");
 assert.ok(d.includes("Fieldproxy")&&d.includes("2026-12-27"));
 assert.ok(d.includes("must not be used"));
 for(const b of BANNED)assert.ok(!b.test(d),"COMPETITORS banned claim "+b);
});
test("README/GTM/PRICING carry Fieldproxy correction, no unretired wedge (2026-12-28)",()=>{
 const r=read("README.md"),g=read("docs/GTM_WEDGE.md"),p=read("docs/PRICING.md");
 for(const [n,d] of [["README",r],["GTM_WEDGE",g],["PRICING",p]]){
  assert.ok(d.includes("Fieldproxy"),n+" names Fieldproxy");
  assert.ok(/2026-12-2[78]/.test(d),n+" dated correction");
  assert.ok(/hypothes/i.test(d)&&/no customer|zero customer/i.test(d),n+" hypotheses/no evidence");
 }
 assert.ok(g.includes("is superseded")&&g.includes("never claim C5 is the only computed notice clock"));
 assert.ok(p.includes("does not validate")&&p.includes("$849"));
 assert.ok(r.includes("57 jurisdiction rule packs"));
 // Drift guard (2026-12-28): README/API_INDEX route counts must equal the
 // routes actually extracted from server.js, and README must not hard-code
 // a test count (it went stale at 645 vs HEAD 648 within one increment).
 const idx=apiIndex(read("src/server.js"),r);
 assert.ok(r.includes(idx.routes.length+" GET routes"),
  "README GET count must match server.js ("+idx.routes.length+")");
 assert.ok(read("docs/API_INDEX.md").includes(idx.routes.length+" GET routes:"),
  "API_INDEX.md header must match server.js; regenerate: node src/api_index.js");
 const current=r.slice(r.indexOf("**Current state"),r.indexOf("\n\n",r.indexOf("**Current state")));
 assert.ok(current.length>0&&!/\b\d+\/\d+ tests\b/.test(current),
  "Current-state paragraph must not hard-code a test count (dated changelog counts below are history); point at node --test");
});
