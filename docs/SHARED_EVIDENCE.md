# Shared evidence

`GET /api/shared-evidence?days=30` (daily-brief line + counts included).

The other evidence checks verify a supporting record exists, is dated, and
agrees with claimed dates/quantities. None checks the record belongs to
*this* project. The same dated record — normalized title + real date —
attached to two different projects is the classic copy-paste /
wrong-project attachment: one packet is proving its survey, notice, or
disposal with another job's paper. A record duplicated within one project
is flagged too: it inflates the packet while only one distinct document
exists.

Rules:

- Match key: title lowercased, non-alphanumerics collapsed, plus the
  record's real date. Titles under 8 normalized characters (generic
  "Survey") and undated records are ignored — undated evidence has its
  own report.
- Only starts within the window (default 30 days, hypothesis) are rows,
  but a shared record's other holder is named even if that project starts
  outside the window — the attachment is wrong either way.
- Counts: `flagged`, `shared` (across projects), `duplicateWithin`,
  `records` (distinct flagged records).

Two genuinely distinct documents can share a title and date; verify before
removing anything. Read-only; nobody is contacted. Pricing/WTP are
hypotheses; no customer evidence yet. Not legal advice.

Run: `node --test test/shared_evidence.test.js` (full suite: `node --test`).
