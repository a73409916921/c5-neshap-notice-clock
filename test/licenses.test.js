import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
import {normalizeLicenses,toCsv} from "../scripts/import-licenses.mjs";
test("license CSV normalize: dedupe, validation, quoted commas",()=>{
 const csv=fs.readFileSync(new URL("./fixtures/licenses.csv",import.meta.url),"utf8");
 const {records,errors}=normalizeLicenses(csv);
 assert.equal(records.length,3); // acme x2 distinct name forms + beta; exact dupe dropped
 assert.equal(records[0].state,"WA");assert.equal(records[0].stage,"target");
 assert.equal(errors.length,3);
 assert.ok(toCsv(records).includes('"Acme Abatement, LLC",WA,WA-123'));
});
test("bad header rejected",()=>assert.ok(normalizeLicenses("a,b\n1,2").errors.length));
