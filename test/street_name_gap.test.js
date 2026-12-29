import test from "node:test";import assert from "node:assert/strict";
import {streetNameKind,streetNameGapReport} from "../src/street_name_gap.js";
const db={entities:[
 {id:"1",name:"NumberOnly",meta:{state:"TX",startDate:"2027-01-05",address:"123, Dallas, TX 75201"}},
 {id:"2",name:"SuffixOnly",meta:{state:"TX",startDate:"2027-01-03",address:"123 N St, Dallas, TX 75201"}},
 {id:"3",name:"UnitOnly",meta:{state:"TX",startDate:"2027-01-04",address:"123 Ste 400, Dallas, TX 75201"}},
 {id:"4",name:"Full",meta:{state:"TX",startDate:"2027-01-04",address:"123 Elm St, Dallas, TX 75201"}},
 {id:"5",name:"Ordinal",meta:{state:"TX",startDate:"2027-01-04",address:"123 5th Ave Ste 9, Dallas, TX 75201"}},
 {id:"6",name:"PoBox",meta:{state:"TX",startDate:"2027-01-04",address:"PO Box 99, Dallas, TX 75201"}},
 {id:"7",name:"NoNumber",meta:{state:"TX",startDate:"2027-01-04",address:"Elm St, Dallas, TX 75201"}},
 {id:"8",name:"Far",meta:{state:"TX",startDate:"2027-03-01",address:"123, Dallas, TX 75201"}},
]};
test("classifies street-name presence",()=>{
 assert.equal(streetNameKind("123, Dallas, TX 75201").kind,"numberOnly");
 assert.equal(streetNameKind("123 N St, Dallas, TX 75201").kind,"suffixOnly");
 assert.equal(streetNameKind("123 Ste 400, Dallas, TX 75201").kind,"unitOnly");
 assert.deepEqual(streetNameKind("123 Elm St, Dallas, TX 75201"),{kind:"hasStreetName",street:"Elm"});
 assert.equal(streetNameKind("123 County Road 12, Dallas, TX 75201").kind,"hasStreetName");
 assert.equal(streetNameKind("PO Box 99, Dallas, TX 75201").kind,"mailing");
 assert.equal(streetNameKind("Elm St, Dallas, TX 75201").kind,"noNumber");});
test("flags upcoming no-street-name starts only",()=>{
 const r=streetNameGapReport(db,"2026-12-26");
 assert.equal(r.flagged,3);assert.equal(r.numberOnly,1);
 assert.equal(r.suffixOnly,1);assert.equal(r.unitOnly,1);
 assert.equal(r.rows[0].name,"SuffixOnly");});
test("clean portfolio verdict",()=>{
 const r=streetNameGapReport({entities:[db.entities[3]]},"2026-12-26");
 assert.equal(r.flagged,0);assert.match(r.verdict,/names a street/);});
