# Virtual Office SaaS

Multi-tenant virtual office with a 2D workspace, proximity audio/video, mentor/student attendance tracking,
reports, and Google Drive recording uploads.

- Requirements: [Virtual_Office_SaaS_SRS_v1.pdf](Virtual_Office_SaaS_SRS_v1.pdf)
- Delivery plan: [docs/PLAN.md](docs/PLAN.md)
- Web architecture & conventions: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Repository layout

```
apps/
  web/     React + TypeScript + Vite client
  api/     Laravel core API (planned)
  world/   Node.js WebSocket world server (planned)
docs/      Plan, architecture, UI/UX assets
```

## Branching (git flow)

`main` (releases) ← `release/*` ← `develop` (integration) ← `feature/*`. Hotfixes branch from `main`.
See [docs/PLAN.md §3](docs/PLAN.md).
