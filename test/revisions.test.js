import test from "node:test";import assert from "node:assert";
import {revisionWatchlist} from "../src/revisions.js";
const db={entities:[
 {id:"a",name:"Grew",meta:{state:"FED",noticeDate:"2026-12-01",startDate:"2027-01-10",sqft:130,originalSqft:100}},
 {id:"b",name:"Near",meta:{state:"FED",noticeDate:"2026-12-01",startDate:"2027-01-10",sqft:117,originalSqft:100}},
 {id:"c",name:"Moved",meta:{state:"FED",noticeDate:"2026-12-01",startDate:"2027-01-12",originalStartDate:"2027-01-10",sqft:100,originalSqft:100}},
 {id:"d",name:"Clear",meta:{state:"FED",noticeDate:"2026-12-01",startDate:"2027-01-10",sqft:105,originalSqft:100}},
 {id:"e",name:"Unfiled",meta:{state:"FED",startDate:"2027-01-10",sqft:200,originalSqft:100}}]};
test("required first, near flagged, clear+unfiled excluded",()=>{
 const r=revisionWatchlist(db,"2026-12-24");
 assert.equal(r.filedCount,4);assert.equal(r.requiredCount,2);assert.equal(r.nearCount,1);
 assert.deepEqual(r.rows.map(x=>x.id),["a","c","b"]);
 assert.equal(r.rows[0].sqPct,30);assert.match(r.rows[2].reason,/within 5 pts/);});
test("empty workspace",()=>{const r=revisionWatchlist({},"2026-12-24");
 assert.equal(r.filedCount,0);assert.deepEqual(r.rows,[]);});
test("rows link to revision packet",()=>{
 assert.equal(revisionWatchlist(db,"2026-12-24").rows[0].packet,"/api/entities/a/packet?format=revision");});
