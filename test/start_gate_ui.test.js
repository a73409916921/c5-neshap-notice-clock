import test from "node:test";import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
test("start gate UI section wired to API + CSV",()=>{
 const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
 const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(html,/id="start-gate"/);assert.match(html,/start-gate\.csv/);
 assert.match(app,/\/api\/start-gate/);assert.match(app,/gate-actions/);
});
