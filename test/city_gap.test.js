import test from "node:test";import assert from "node:assert/strict";
import {cityKind,cityGapReport} from "../src/city_gap.js";
const db={entities:[
 {id:"1",name:"NoCity",meta:{state:"TX",startDate:"2027-01-05",address:"123 Elm St, TX 75201"}},
 {id:"2",name:"StreetOnly",meta:{state:"TX",startDate:"2027-01-03",address:"123 Elm St"}},
 {id:"3",name:"Full",meta:{state:"TX",startDate:"2027-01-04",address:"123 Elm St, Dallas, TX 75201"}},
 {id:"4",name:"Suite",meta:{state:"TX",startDate:"2027-01-04",address:"123 Elm St Ste 400, Dallas, TX 75201"}},
 {id:"5",name:"PoBox",meta:{state:"TX",startDate:"2027-01-04",address:"PO Box 99, Dallas, TX 75201"}},
 {id:"6",name:"Far",meta:{state:"TX",startDate:"2027-03-01",address:"123 Elm St, TX 75201"}},
]};
test("classifies city presence",()=>{
 assert.equal(cityKind("123 Elm St, TX 75201").kind,"noCity");
 assert.equal(cityKind("123 Elm St").kind,"streetOnly");
 assert.deepEqual(cityKind("123 Elm St, Dallas, TX 75201"),{kind:"hasCity",city:"Dallas"});
 assert.equal(cityKind("PO Box 99, Dallas, TX 75201").kind,"mailing");});
test("flags upcoming no-city starts only",()=>{
 const r=cityGapReport(db,"2026-12-26");
 assert.equal(r.flagged,2);assert.equal(r.noCity,1);assert.equal(r.streetOnly,1);
 assert.equal(r.rows[0].name,"StreetOnly");});
test("clean portfolio verdict",()=>{
 const r=cityGapReport({entities:[db.entities[2]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/names a city/);});
