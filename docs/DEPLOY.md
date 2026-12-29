# Deploy (free-tier, no signup performed)

The app is dependency-free Node; any host that runs a container or
`node src/server.js` works. State is one JSON file — mount persistent
storage at `/data` or set `DATA_FILE` to a persistent path, and use
`/api/export` for backups.

## Docker (local check)
```bash
cd ~/workspace/choices/C5
docker build -t neshap-notice-clock .
docker run -p 8000:8000 -v neshap-data:/data neshap-notice-clock
# http://localhost:8000
```

## Free-tier options (write-up only; nothing signed up)
- **Fly.io / Render / Railway free or trial tiers:** deploy the Dockerfile,
  set `PORT` from the platform env, attach a small persistent volume at
  `/data`. Watch for sleep-on-idle on free tiers (cold starts).
- **A $0 home server / Raspberry Pi:** `node src/server.js` behind a
  reverse proxy with HTTPS (Caddy/Cloudflare Tunnel).
- **Before real customers:** add auth + per-firm tenancy, HTTPS-only,
  automated backups of `/data/db.json`, and uptime checks on `/api/health`.
  The current build is a single-tenant pilot.

Hardening (Round 16): see docs/SECURITY.md; smoke: node scripts/smoke.mjs http://localhost:8000
