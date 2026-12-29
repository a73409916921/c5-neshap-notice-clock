# Filed-notice drift
GET /api/notice-drift?maxLeadDays=60&zombieGraceDays=14 — filed notices that
no longer describe a live, near-term job:
- **long-lead**: start still future but filed >maxLeadDays before it;
  quantities/crew/dates may have drifted, some authorities time-limit
  notice validity — re-verify, revised notice may be required.
- **zombie**: start >zombieGraceDays ago, no completed closeout for the
  project — confirm the job ran (completion/closeout) or withdraw the notice.
Distinct from /api/notice-aging (unfiled, past deadline) and
/api/notice-revisions (start moved vs filed start). Surfaced in daily brief.
Windows are hypotheses; validity periods vary by jurisdiction — verify with
the delegated authority. Read-only; nothing filed/withdrawn/sent. Not legal
advice. No customer evidence; pricing/WTP remain hypotheses.
