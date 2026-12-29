import test from "node:test";import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {extractGetRoutes, extractRoutes, extractParamRoutes, apiIndex} from "../src/api_index.js";

test("extracts GET routes only, deduped and sorted", () => {
  const src = 'if(p==="/api/b"&&req.method==="GET")x();' +
    'if(p==="/api/a"&&req.method==="GET")y();' +
    'if(p==="/api/a"&&req.method==="GET")y();' +
    'if(p==="/api/c"&&req.method==="POST")z();';
  assert.deepEqual(extractGetRoutes(src), ["/api/a", "/api/b"]);
});

test("flags routes missing from README and indexes every real route", () => {
  const idx = apiIndex(
    'if(p==="/api/known"&&req.method==="GET")x();if(p==="/api/hidden"&&req.method==="GET")y();',
    "Docs mention GET /api/known only.");
  assert.deepEqual(idx.undocumented, ["/api/hidden"]);
  assert.match(idx.markdown, /\/api\/hidden.*not in README/);
  // Real server: index must cover every route it actually serves.
  const real = apiIndex(
    readFileSync(new URL("../src/server.js", import.meta.url), "utf8"),
    readFileSync(new URL("../README.md", import.meta.url), "utf8"));
  assert.ok(real.routes.length >= 80, `expected >=80 GET routes, got ${real.routes.length}`);
  for (const r of real.routes) assert.ok(real.markdown.includes(`GET ${r}`), r);
  assert.equal(real.documented.length + real.undocumented.length, real.routes.length);
});

test("indexes mutating routes separately and flags undocumented ones", () => {
  const src = 'if(p==="/api/a"&&req.method==="GET")x();' +
    'if(p==="/api/a"&&req.method==="POST")y();' +
    'if(p==="/api/b"&&req.method==="DELETE")z();';
  assert.deepEqual(extractRoutes(src).map(r=>r.method+" "+r.path),
    ["GET /api/a","POST /api/a","DELETE /api/b"]);
  const idx = apiIndex(src, "Docs mention /api/a only.");
  assert.equal(idx.mutating.length, 2);
  assert.deepEqual(idx.mutUndocumented.map(r=>r.path), ["/api/b"]);
  assert.match(idx.markdown, /DELETE \/api\/b.*not in README/);
  // Real server: every literal mutating route must be indexed.
  const real = apiIndex(
    readFileSync(new URL("../src/server.js", import.meta.url), "utf8"),
    readFileSync(new URL("../README.md", import.meta.url), "utf8"));
  assert.ok(real.mutating.length >= 10, `expected >=10 mutating, got ${real.mutating.length}`);
  for (const r of real.mutating)
    assert.ok(real.markdown.includes(`${r.method} ${r.path}`), r.method+" "+r.path);
});

test("extracts parameterized routes incl. alternation sub-routes", () => {
  const src = String.raw`const cm=p.match(/^\/api\/credentials\/([^/]+)$/);` +
    String.raw`const m=p.match(/^\/api\/entities\/([^/]+)(\/(readiness|packet))?$/);`;
  assert.deepEqual(extractParamRoutes(src),
    ["/api/credentials/:id","/api/entities/:id","/api/entities/:id/packet","/api/entities/:id/readiness"]);
  const real = extractParamRoutes(
    readFileSync(new URL("../src/server.js", import.meta.url), "utf8"));
  for (const p of ["/api/credentials/:id","/api/milestones/:id","/api/entities/:id/packet"])
    assert.ok(real.includes(p), p);
});
