# Inspection Readiness module
Synthesizes R24 milestone calendar (`src/milestones.js`) with R26 regulator-visit simulator findings.
Given a permit/inspection milestone: readiness checklist (common + kind-specific), evidence-gathering
steps for missing items, score/verdict (ready / nearly-ready / not-ready / overdue), overdue + due-soon
+ missing-evidence alerts. Milestone `evidenceDone: [ids]` marks gathered evidence.
API: `GET /api/inspection-readiness`; alerts merge into `/api/reminders`; count in `/api/dashboard`.
Logic `src/inspection_readiness.js`, tests `test/inspection_readiness.test.js`.
Operational guidance only, not legal advice; verify jurisdiction requirements.
