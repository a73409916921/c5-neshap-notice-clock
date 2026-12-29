# Permit calendar module
Renewal status (expired/renew-soon<=45d/ok), API GET/POST /api/permits, reminders merged.

## Project milestone calendar (module 2)
Per-project milestones: permit-obtained, start-notice, pre-inspection, final-clearance,
waste-disposal, closeout, custom. Custom milestones take a due date, or startDate + offsetDays
with dayType working|calendar.
Start-notice due dates derive from verified C5 rule packs (noticeWorkingDays, calendar timing
where encoded, holidaysExcluded where encoded) and carry the pack citation + source:"rule-pack".
Unknown/unverified jurisdictions fall back to user-defined dates, labeled source:"user-defined".
API: GET/POST /api/milestones, DELETE /api/milestones/:id. Overdue/due-soon feed /api/reminders
and the dashboard count. Seeded SAMPLE milestones included. Not legal advice.
