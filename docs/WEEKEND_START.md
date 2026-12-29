# Weekend/holiday starts
weekendStartReport(db,today,{days=30}) — upcoming jobs whose startDate is
Sat/Sun or a federal holiday, soonest-first, with owner/crew/noticeFiled.
Distinct from filing_window (deadline landing on a non-business day): this is
the start itself — crew/inspector coverage and phone-revision windows
(>=24h before start in several packs) must be confirmed before the prior
business day. GET /api/weekend-starts?days=30; daily-brief line + weekendStarts.
Read-only; window is a hypothesis; verify agency hours; not legal advice.
Pricing/WTP hypotheses only; no customer evidence yet.
