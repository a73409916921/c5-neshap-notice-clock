import test from "node:test";import assert from "node:assert";
import {readiness,validate,revisionInfo,revisionPacket} from "../src/logic.js";
import {dataQualityReport} from "../src/data_quality.js";
const base=(meta)=>({name:"Cuft job",meta:{kind:"renovation",startDate:"2027-03-01",...meta},
 checklist:{survey:true,notice:true,quantities:true,workplan:true,disposal:true},records:[]});
test("35 cu ft alone triggers federal notice + wait clock",()=>{
 const r=readiness(base({state:"TX",sqft:10,linearFt:10,cuft:35}),"2027-02-25");
 assert.equal(r.facts["Notification required"],"yes");
 assert.ok(r.blockers.some(b=>b.includes("Notice deadline passed")),r.blockers.join(";"));
});
test("34 cu ft stays below threshold",()=>{
 const r=readiness(base({state:"TX",sqft:10,linearFt:10,cuft:34}),"2027-01-01");
 assert.equal(r.facts["Notification required"],"no (below threshold)");
});
test("cu ft triggers wait even in lower-threshold state (WA)",()=>{
 const r=readiness(base({state:"WA",sqft:50,linearFt:0,cuft:40}),"2027-02-25");
 assert.ok(r.blockers.some(b=>b.includes("Notice deadline passed")),r.blockers.join(";"));
});
test("cu ft growth >=20% triggers revision",()=>{
 const e=base({state:"TX",cuft:36,originalCuft:30,noticeDate:"2027-01-10"});
 assert.equal(revisionInfo(e).cuPct,20);
 assert.equal(revisionInfo(e).quantityTrigger,true);
 assert.ok(revisionPacket(e,"2027-01-15",false).includes("cu ft 30 → 36 (20%)"));
 assert.ok(readiness(e,"2027-01-15").blockers.some(b=>b.includes("revised notification required")));
});
test("validate rejects bad cuft / original quantities",()=>{
 assert.ok(validate({name:"x",meta:{cuft:-1}}).length);
 assert.ok(validate({name:"x",meta:{originalCuft:"30"}}).length);
 assert.equal(validate({name:"x",meta:{cuft:35}}).length,0);
});
test("data quality flags bad cuft, accepts cuft-only quantities",()=>{
 const bad=dataQualityReport({entities:[{id:"a",name:"A",meta:{state:"TX",startDate:"2027-03-01",cuft:"lots"}}]},"2027-01-01");
 assert.ok(bad.issues.some(i=>i.code==="bad-quantity"&&i.field==="meta.cuft"));
 const ok=dataQualityReport({entities:[{id:"b",name:"B",meta:{state:"TX",startDate:"2027-03-01",cuft:40},checklist:{}}]},"2027-01-01");
 assert.ok(!ok.issues.some(i=>i.code==="no-quantities"));
});
