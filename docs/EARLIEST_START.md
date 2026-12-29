# Earliest lawful start

`GET /api/earliest-start` — schedule protection: what a missed notice
deadline does to the planned start.

- Filed jobs and unfiled jobs still inside their notice window keep
  their planned start (`filed` / `on-time`, or `file-now` within 3 days
  of the deadline).
- An unfiled job past its computed notice deadline `must-slip`:
  filing today makes the earliest lawful start = planned start +
  days past deadline. Every further day unfiled adds a slip day.
- Response: rows worst-slip first, band counts, `totalSlipDays`
  (forced idle/slip days across the portfolio), verdict.

Guidance only, not legal advice — verify the notice period and any
waiver/emergency provisions with the delegated authority. No customer
evidence; slip arithmetic is a model of the pack deadline.
