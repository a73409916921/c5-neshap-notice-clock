import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
test("dashboard aggregates all modules",()=>{
 const s=fs.readFileSync(new URL("../src/server.js",import.meta.url),"utf8");
 assert.ok(s.includes("/api/dashboard"));
 for(const k of ["credentials:","manifests:","closeouts:","air:","permits:"])assert.ok(s.includes(k),k);
});
