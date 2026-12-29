# Revision watchlist
`GET /api/revisions` — read-only aggregate over filed notices (`noticeDate` set).
- `required`: quantity up ≥ the jurisdiction pack's revision threshold
  (federal default ≥20%, 40 CFR 61.145(b)(2)) or start date changed since notice.
- `near`: quantity growth within 5 percentage points of the threshold — plan the
  revision before the next change order crosses it.
- Clear and unfiled projects are excluded; counts report filed/required/near.
- Each row links to `/api/entities/:id/packet?format=revision`.
Verify current agency revision rules/fees before filing; pack data is a dated snapshot.
