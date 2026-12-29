import test from "node:test";import assert from "node:assert/strict";
import {dayTypeLabel,reminderAction,sortByUrgency,duplicateNameWarning} from "../src/ux.js";
test("day type plain label",()=>{assert.match(dayTypeLabel({timing:"calendar"}),/weekends count/);assert.match(dayTypeLabel({}),/Mon/);});
test("reminder next action",()=>assert.match(reminderAction("notice"),/File/));
test("urgency sort",()=>assert.deepEqual(sortByUrgency([{state:"ok",due:"2026-01-01"},{state:"overdue",due:"2026-02-01"}]).map(x=>x.state),["overdue","ok"]));

test("duplicate name warning",()=>{assert.match(duplicateNameWarning([{name:"Alpha Job"}]," alpha job "),/already exists/);assert.equal(duplicateNameWarning([{name:"Alpha"}],"Beta"),null);});
import {reminderDigest} from "../src/ux.js";
test("reminder digest groups",()=>{const d=reminderDigest([{when:"2026-12-23"},{when:"2026-12-24"},{when:"2026-12-25"}],"2026-12-24");assert.deepEqual(d.counts,{overdue:1,today:1,upcoming:1});});
