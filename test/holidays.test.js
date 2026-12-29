import test from "node:test";import assert from "node:assert/strict";
import {federalHolidays,isFederalHoliday,HOLIDAYS} from "../src/rules.js";
import {workingDaysBefore} from "../src/logic.js";
// The previously hardcoded set, kept as ground truth for 2026.
const OLD_2026=["2026-01-01","2026-01-19","2026-02-16","2026-05-25","2026-06-19",
 "2026-07-03","2026-09-07","2026-10-12","2026-11-11","2026-11-26","2026-12-25"];
const OLD_2027=["2027-01-01","2027-01-18","2027-02-15","2027-05-31","2027-06-18",
 "2027-07-05","2027-09-06","2027-10-11","2027-11-11","2027-11-25","2027-12-24"];
test("computed holidays reproduce the old hardcoded 2026 set exactly",()=>{
 assert.deepEqual([...federalHolidays(2026)].sort(),OLD_2026);});
test("2027 = old set + 2027-12-31 (observed for Saturday 2028-01-01, previously missed)",()=>{
 assert.deepEqual([...federalHolidays(2027)].sort(),[...OLD_2027,"2027-12-31"].sort());});
test("beyond the old horizon: 2028 observed shifts",()=>{
 assert.equal(isFederalHoliday("2028-11-10"),true); // Veterans Sat -> Fri
 assert.equal(isFederalHoliday("2028-07-04"),true);
 assert.equal(isFederalHoliday("2028-01-01"),false); // observed 2027-12-31
 assert.equal(isFederalHoliday("2035-12-25"),true);
 assert.equal(isFederalHoliday("garbage"),false);});
test("HOLIDAYS back-compat set spans 2026-2035",()=>{
 for(const d of OLD_2026)assert.ok(HOLIDAYS.has(d));
 assert.ok(HOLIDAYS.has("2035-01-01"));});
test("holiday-excluded working days skip 2027-12-31 and 2028 holidays",()=>{
 // 1 working day before Mon 2028-01-03, excluding holidays: Fri 12-31 is the
 // observed New Year holiday, so it lands Thu 2027-12-30 (not 12-31).
 assert.equal(workingDaysBefore("2028-01-03",1,true),"2027-12-30");
 assert.equal(workingDaysBefore("2028-01-03",1,false),"2027-12-31");});
