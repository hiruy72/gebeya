# Docker

Gebeya uses Docker for the **web client** and **contributor CI checks**. The Expo mobile app is not containerized (use Expo Go / simulators locally).

## Files

| File | Purpose |
|------|---------|
| `Dockerfile.web` | Multi-stage build: Vite → nginx |
| `Dockerfile.web-dev` | Vite dev server with bind mount |
| `Dockerfile.checks` | Mobile typecheck, lint, Jest, Vitest |
| `nginx.conf` | SPA fallback for React Router |

## Usage

From the repo root (with `.env` containing `VITE_SUPABASE_*`):

```bash
docker compose up web --build          # http://localhost:3000
docker compose --profile dev up web-dev --build   # http://localhost:5173
docker compose --profile ci run --rm checks
```

Or use npm scripts: `npm run docker:web`, `npm run docker:web:dev`, `npm run docker:checks`.
