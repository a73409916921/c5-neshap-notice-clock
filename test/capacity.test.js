import test from "node:test";import assert from "node:assert/strict";
import {capacityForecast} from "../src/capacity.js";
const db={entities:[{name:"A",meta:{startDate:"2026-12-25"}},{name:"B",meta:{startDate:"2026-12-25"}},{name:"C",meta:{startDate:"2026-12-25"}}],milestones:[{due:"2026-12-25",label:"notice"},{due:"2026-12-25",label:"done",done:true}]};
test("overload flagged",()=>{const r=capacityForecast(db,"2026-12-24",{crews:2,days:3});assert.equal(r.overloadedDays,1);assert.equal(r.rows[1].load,4);});
test("enough crews ok",()=>assert.equal(capacityForecast(db,"2026-12-24",{crews:9,days:3}).overloadedDays,0));
test("window bounds",()=>{const r=capacityForecast(db,"2026-12-24",{crews:1,days:1});assert.equal(r.rows.length,1);assert.equal(r.overloadedDays,0);});
test("clamps bad input",()=>{const r=capacityForecast({},"2026-12-24",{crews:0,days:999});assert.equal(r.crews,1);assert.equal(r.days,90);});
