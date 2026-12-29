# Security & hardening audit (Round 16, 2026-12-22)
Verified: static allowlist only (index/styles/app/demo/site pages); /data/*, /src/*, /test/*,
traversal → 403 (smoke-tested). Headers: CSP, nosniff, frame DENY, referrer no-referrer.
Rate limit 300/min/IP; 64KB body cap → 413; input validation on entities + waitlist;
XSS escaping in app/packets; JSON persistence via DATA_FILE/WAITLIST_FILE, atomicity = single
writeFileSync (pilot-grade; not multi-writer safe). No auth/billing — single-tenant pilot only,
do not expose publicly with real customer data until auth exists.
A11y fixes: skip link, labeled waitlist/search inputs (were placeholder-only), focus-visible
outline, aria-label/live regions, muted contrast darkened. Perf: site/index 69KB inline,
no external CSS/JS anywhere, cache-control public max-age=3600 on static.
Regression tests: test/hardening.test.js; HTTP smoke: scripts/smoke.mjs (24 checks).
