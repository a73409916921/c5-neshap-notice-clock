import test from "node:test";import assert from "node:assert/strict";
import fs from "node:fs";
const css=fs.readFileSync(new URL("../styles.css",import.meta.url),"utf8");
const html=fs.readFileSync(new URL("../index.html",import.meta.url),"utf8");
const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
test("theme toggle present and persisted",()=>{
 assert.match(html,/id="theme-toggle"/);
 assert.match(app,/localStorage\.setItem\("c5-theme"/);
 assert.match(css,/:root\[data-theme="dark"\] body/);
 assert.match(css,/prefers-color-scheme:dark/);
});
test("print CSS hides controls and forces light paper from dark mode",()=>{
 assert.match(css,/@media print\{[^}]*#theme-toggle,button/);
 assert.match(css,/@media print\{[\s\S]*color-scheme:light/);
 assert.match(css,/body,section,\.card,li,td,th\{color:#000!important\}/);
});
test("dark mode covers form controls and links",()=>{
 assert.match(css,/:root\[data-theme="dark"\] textarea/);
 assert.match(css,/:root\[data-theme="dark"\] a\{/);
});
test("portfolio + compliance report UI sections exist for dark/print",()=>{
 assert.match(html,/id="portfolio"/);assert.match(html,/id="compliance-report"/);
 assert.match(app,/\/api\/compliance-report/);assert.match(app,/\/api\/compliance-portfolio/);
});

test("targeted print for portfolio + report, dark-safe badges",()=>{
 assert.match(html,/data-print-target="portfolio"/);
 assert.match(html,/data-print-target="compliance-report"/);
 assert.match(app,/dataset\.printing=btn\.dataset\.printTarget/);
 assert.match(app,/afterprint/);
 assert.match(css,/body\[data-printing="portfolio"\] main>#portfolio/);
 assert.match(css,/body\[data-printing="compliance-report"\] main>#compliance-report/);
 assert.match(css,/:root\[data-theme="dark"\] \[data-badge="blocked"\]/);
});

test("theme toggle exposes pressed state",()=>{
 assert.match(html,/id="theme-toggle"[^>]*aria-pressed="false"/);
 assert.match(app,/setAttribute\("aria-pressed"/);
});
test("print heading orphans + forced-colors badges",()=>{
 assert.match(css,/#portfolio h2,#compliance-report h2\{break-after:avoid/);
 assert.match(css,/@media\(forced-colors:active\)/);
});
test("reduced motion, dark scrollbar, print hides section links",()=>{
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/:root\[data-theme="dark"\]\{scrollbar-color:/);
 assert.match(css,/#portfolio a,#compliance-report a\{display:none!important\}/);
});

test("targeted print includes protection ledger",()=>{
 assert.match(html,/data-print-target="protection-ledger"/);
 assert.match(css,/body\[data-printing="protection-ledger"\] main>#protection-ledger/);
});
test("ledger dark surface + print verdict",()=>{
 assert.match(css,/:root\[data-theme="dark"\] #protection-ledger\{background:/);
 assert.match(css,/#ledger-line\{font-size:11pt/);
});
test("ledger states dark + print",()=>{
 assert.match(css,/:root\[data-theme="dark"\] #ledger-states li\{color:/);
 assert.match(css,/#ledger-states\{font-size:10\.5pt/);
});
test("ledger heads dark + print",()=>{
 assert.match(css,/:root\[data-theme="dark"\] #ledger-heads\{color:/);
 assert.match(css,/#ledger-heads\{font-weight:600/);
});
test("ledger months dark + print",()=>{
 assert.match(css,/:root\[data-theme="dark"\] #ledger-months li\{color:/);
 assert.match(css,/#ledger-months\{font-size:10\.5pt/);
});

test("ledger streak in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.streak/);
 assert.match(css,/#ledger-heads/);
});

test("ledger filing lead in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.filingLead/);
});

test("ledger atRisk in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.atRisk/);
});

test("ledger at-risk list dark + print",()=>{
 assert.match(html,/id="ledger-atrisk"/);
 assert.match(css,/:root\[data-theme="dark"\] #ledger-atrisk li\{color:/);
 assert.match(css,/#ledger-atrisk\{font-size:10\.5pt/);
});

test("ledger half-life in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.halfLife/);
});

test("ledger decay in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.decayRate30d/);
});

test("ledger stability in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.stabilityDays/);
});

test("ledger steepest drop in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.steepestDrop/);
});

test("dark focus ring + print selection",()=>{
 assert.match(css,/:root\[data-theme="dark"\] :focus-visible\{outline-color:#ffb35c\}/);
 assert.match(css,/@media print\{::selection/);
});

test("ledger drop count in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.dropCount30d/);
});

test("ledger avg drop in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.avgDrop30d/);
});

test("ledger total drop in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.totalDrop30d/);
});

test("print hides scrollbars, expands lists",()=>{
 const css=fs.readFileSync(new URL("../styles.css",import.meta.url),"utf8");
 assert.match(css,/scrollbar-width:none/);
 assert.match(css,/max-height:none!important/);
});

test("ledger min drop in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.minDrop30d/);
});

test("ledger median drop in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.medianDrop30d/);
});

test("ledger longest quiet stretch in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.longestQuietStretch30d/);
 assert.match(app,/r\.health\.longestQuietWindow30d/);
});

test("ledger spread drop in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.spreadDrop30d/);
});

test("ledger quiet day count in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.quietDayCount30d/);
});

test("ledger worst drop week in heads (dark/print styled)",()=>{
 const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/r\.health\.worstDropWeek30d/);
});
