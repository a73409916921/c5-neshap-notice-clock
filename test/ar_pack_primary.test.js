import test from "node:test"; import assert from "node:assert/strict";
import {packFor} from "../src/rules.js";
import {contentVerifiedAt} from "../src/pack_verification.js";
const ar=packFor("AR");
test("AR primary source (adeq.state.ar.us asbestos, verified 2026-12-29)",()=>{
 assert.equal(ar.url,"https://adeq.state.ar.us/air/asbestos/");
 assert.equal(ar.noticeWorkingDays,10); assert.equal(ar.demoAlways,true);
 assert.equal(ar.sqft,160); assert.equal(ar.linearFt,260);
 // demo tiers: <=1 no fee, >1 $75, >=160sq or >=260lin $375 (160 lin alone is $75)
 assert.equal(ar.fee({kind:"demolition",sqft:1}),0);
 assert.equal(ar.fee({kind:"demolition",sqft:2}),75);
 assert.equal(ar.fee({kind:"demolition",linearFt:160}),75);
 assert.equal(ar.fee({kind:"demolition",sqft:160}),375);
 assert.equal(ar.fee({kind:"demolition",linearFt:260}),375);
 // renovation tiers + emergency/annual
 assert.equal(ar.fee({sqft:5000}),225);
 assert.equal(ar.fee({sqft:5001}),375);
 assert.equal(ar.fee({sqft:10001}),750);
 assert.equal(ar.fee({emergency:true,sqft:9000}),225);
 assert.equal(ar.fee({annual:true}),1125);
 assert.match(ar.citation,/Arkansas Rule 21 Ch\. 6/);
 assert.match(ar.notes,/21\.601/); assert.match(ar.notes,/21\.603\(B\)/);
 assert.match(ar.notes,/SEEK submission deemed written delivery/);
 assert.match(ar.notes,/timing not stated on adeq\.state\.ar\.us/);
 assert.match(ar.revisionNote,/\$50/);
 assert.equal(contentVerifiedAt(ar),"2026-12-29");});
