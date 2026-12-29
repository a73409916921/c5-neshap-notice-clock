# Waste manifest module (compliance-OS wedge)
Tracks asbestos waste shipments and signed disposal-copy return. 35-day target is an
operational default — verify state/facility requirements; not legal advice.
API: GET/POST /api/manifests (validated). Logic src/manifests.js, tests test/manifests.test.js,
seeded overdue + closed SAMPLE shipments, UI panel on app home.
