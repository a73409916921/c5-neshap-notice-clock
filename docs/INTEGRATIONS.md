# Integration plan (no external APIs contacted; local CSV adapter shipped)
Adapter: src/integrations.js exportCsv/importCsv (generic|quickbooks|procore|buildertrend), tested.
## QuickBooks (accounting)
Sync: customer/job, service date, notification fee as billable line. Auth later: Intuit OAuth2
(developer app + realm), scope accounting; never store credentials locally. CSV now: Customer,Job,ServiceDate,Description,Qty.
## Procore (GC project management)
Sync: project name/number, start date, state, sq ft → C5 clock; push deadline back as milestone.
Auth later: Procore OAuth2 + company/project permissions. CSV now: Project Name,Project Number,Start Date,State,Square Footage.
## Buildertrend (residential/small GC)
Sync: job, client, start date, state, notes. Auth later: partner API key/OAuth per Buildertrend program.
CSV now: Job Name,Client,Start Date,Address State,Notes.
Principles: CSV first (works today, no signup), OAuth only with customer consent, sync dates/customers
only — no filing credentials, no auto-submit to regulators.
