import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
const nh=packFor("NH");
test("NH primary source + 2026 Type A/B/C fees (Env-A 1806.08, #14467)",()=>{
 assert.match(nh.url,/gc\.nh\.gov/); assert.match(nh.citation,/1806\.08/);
 assert.equal(nh.fee({sqft:1000,noticeDate:"2026-06-01"}),575);
 assert.equal(nh.fee({linearFt:500,noticeDate:"2026-06-01"}),575);
 assert.equal(nh.fee({sqft:200,noticeDate:"2026-06-01"}),450);
 assert.equal(nh.fee({linearFt:260,noticeDate:"2026-06-01"}),450);
 assert.equal(nh.fee({sqft:100,noticeDate:"2026-06-01"}),100);
 assert.equal(nh.fee({cuft:35,noticeDate:"2026-06-01"}),450);});
test("NH 2027+ fees step up; minor/demo-only no fee",()=>{
 assert.equal(nh.fee({sqft:1000,startDate:"2027-02-01"}),725);
 assert.equal(nh.fee({sqft:200,startDate:"2027-02-01"}),600);
 assert.equal(nh.fee({sqft:100,startDate:"2027-02-01"}),125);
 assert.equal(nh.fee({sqft:25,linearFt:10,noticeDate:"2026-06-01"}),0);
 assert.equal(nh.fee({kind:"demolition",noticeDate:"2026-06-01"}),0);
 assert.match(nh.feeNote,/\$40 in 2026, \$60 2027\+/);});
