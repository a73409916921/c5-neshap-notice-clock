import test from "node:test";import assert from "node:assert";
import {extractText,diffSnapshots} from "../scripts/watch-rules.mjs";
test("extractText strips tags/scripts",()=>{assert.equal(extractText("<p>Hello <b>10 working days</b></p><script>x()</script>"),"Hello 10 working days");});
test("diffSnapshots reports new/changed/unchanged",()=>{
 const prev={TX:{hash:"a",fetchedAt:"2026-12-21"},WA:{hash:"b",fetchedAt:"2026-12-21"}};
 const next={TX:{hash:"a"},WA:{hash:"c"},NY:{hash:"d"}};
 assert.deepEqual(diffSnapshots(prev,next),["TX: unchanged","WA: CHANGED since 2026-12-21","NY: new source"]);});
test("diff distinguishes fetch error vs change",()=>{
 assert.deepEqual(diffSnapshots({WA:{hash:"fetch-error",fetchedAt:"x"}},{WA:{hash:"abc"}}),["WA: recovered (was fetch-error)"]);
 assert.deepEqual(diffSnapshots({WA:{hash:"abc",fetchedAt:"x"}},{WA:{hash:"fetch-error"}}),["WA: FETCH ERROR/BLOCKED (was ok)"]);});
import {isBlocked} from "../scripts/watch-rules.mjs";
test("isBlocked detects bot walls",()=>{assert.equal(isBlocked("403 ERROR request could not be satisfied"),true);
 assert.equal(isBlocked("Asbestos notification 10 working days ".repeat(200)),false);});

test("request-rejected block detected",()=>{assert.equal(isBlocked("Request Rejected The requested URL was rejected. Please consult with your administrator."),true);});
