import test from "node:test";import assert from "node:assert/strict";
import {slackReport} from "../src/slack.js";
const db={entities:[
 {id:"a",name:"Soon",meta:{state:"TX",startDate:"2027-01-15"}},
 {id:"b",name:"Filed",meta:{state:"TX",startDate:"2027-01-15",noticeDate:"2026-12-20"}},
 {id:"c",name:"NoStart",meta:{state:"TX"}}]};
test("unfiled only, banded",()=>{const r=slackReport(db,"2026-12-24");assert.equal(r.rows.length,1);assert.ok(r.rows[0].slackDays>3);assert.equal(r.rows[0].band,"ok");});
test("overdue band",()=>{const r=slackReport(db,"2027-02-01");assert.equal(r.rows[0].band,"overdue");assert.equal(r.counts.overdue,1);});
test("empty safe",()=>assert.deepEqual(slackReport({},"2026-12-24").rows,[]));
