import test from "node:test"; import assert from "node:assert";
import { readiness, workingDaysBefore } from "../src/logic.js";
import { RULE_PACKS } from "../src/rules.js";
const base = { id: "x", name: "P", checklist: { survey: true, notice: true, quantities: true, workplan: true, disposal: true }, records: [] };
const mk = (meta) => ({ ...base, meta: { kind: "renovation", sqft: 0, linearFt: 0, startDate: "2027-03-01", noticeDate: "2027-02-01", ...meta } });

test("all 5 state packs + federal present with citation and source", () => {
  for (const c of ["TX", "WA", "CO", "MA", "FL", "FED"]) {
    assert.ok(RULE_PACKS[c].citation.length > 3, c);
    assert.ok(RULE_PACKS[c].url.startsWith("http"), c);
  }
});
test("TX: demolition always notified, fee at least $55+3%", () => {
  const r = readiness(mk({ state: "TX", kind: "demolition", noticeDate: null }), "2027-02-20");
  assert.equal(r.facts["Notification required"], "yes");
  assert.ok(r.blockers.some(b => b.includes("deadline passed")));
  assert.ok(r.facts["Est. filing fee"].includes("$57"));
});
test("WA: lower thresholds trigger notice at 60 sq ft", () => {
  const r = readiness(mk({ state: "WA", sqft: 60, noticeDate: null }), "2027-02-01");
  assert.equal(r.facts["Notification required"], "yes");
  const fed = readiness(mk({ state: "FED", sqft: 60 }), "2027-02-01");
  assert.equal(fed.facts["Notification required"], "no (below threshold)");
});
test("CO: single-family trigger 32 sq ft; commercial permit fee $400", () => {
  const sf = readiness(mk({ state: "CO", buildingType: "single-family", sqft: 40 }), "2027-02-01");
  assert.equal(sf.facts["Notification required"], "yes");
  const com = readiness(mk({ state: "CO", sqft: 500 }), "2027-02-01");
  assert.ok(com.facts["Est. filing fee"].includes("$400"));
});
test("MA: any amount notified, $100 fee, holidays excluded from count", () => {
  const r = readiness(mk({ state: "MA", sqft: 5 }), "2027-02-01");
  assert.equal(r.facts["Notification required"], "yes");
  assert.ok(r.facts["Est. filing fee"].includes("$100"));
  // Start Mon 2026-12-28; 10 working days back excluding Christmas (Fri 2026-12-25) lands earlier than without exclusion.
  assert.ok(workingDaysBefore("2026-12-28", 10, true) < workingDaysBefore("2026-12-28", 10, false));
});
test("FL: $100 pay-now fee, late notice blocked with citation", () => {
  const r = readiness(mk({ state: "FL", sqft: 500, noticeDate: "2027-02-25" }), "2027-02-26");
  assert.ok(r.facts["Est. filing fee"].includes("$100"));
  assert.ok(r.blockers.some(b => b.includes("62-257")));
});
test("working-day deadline skips weekends", () => {
  // Start Monday 2027-03-01; 10 working days before = Monday 2027-02-15.
  assert.equal(workingDaysBefore("2027-03-01", 10), "2027-02-15");
});
