# Webhook preview
`GET /api/webhook-preview?minLevel=2` returns the JSON events a future
webhook would POST for escalations at/above minLevel (0-3, default 2).
Preview only: no URL is fetched, nothing is sent. Real delivery needs
auth, signing, retries, and explicit approval first.
