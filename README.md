# Gebeya (ገበያ)

Ethiopian social-commerce marketplace — discover verified sellers, browse product posts, and connect via WhatsApp or phone.

## Stack

| Layer | Technology |
|-------|------------|
| Mobile | Expo SDK 54, React Native, Expo Router, NativeWind |
| Web | Vite, React, Tailwind CSS |
| Backend | Supabase (Postgres, Auth, Storage, RLS) |
| State | Zustand + React hooks |

## Quick start

```bash
# Mobile
cp .env.example .env   # add Supabase URL + anon key
npm install
npx expo start -c

# Web (optional)
cd web && npm install && npm run dev

# Docker — web client + contributor checks (requires Docker Desktop)
cp .env.example .env   # include VITE_SUPABASE_* for web build
npm run docker:web              # production web → http://localhost:3000
npm run docker:web:dev          # Vite dev server → http://localhost:5173
npm run docker:checks           # typecheck, lint, test (no local Node needed)
```

## Docker

| Service | Command | URL / purpose |
|---------|---------|----------------|
| Web (nginx) | `npm run docker:web` | http://localhost:3000 |
| Web dev | `npm run docker:web:dev` | http://localhost:5173 (hot reload) |
| Mobile CI checks | `npm run docker:checks` | Runs typecheck, lint, Jest, Vitest |

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` before building the web image. The Expo mobile app still runs locally with `npx expo start` (device/emulator).

See [`docker/`](docker/) for Dockerfiles and [`CONTRIBUTING.md`](CONTRIBUTING.md) for the contributor workflow.

## Environment

See [`.env.example`](.env.example). Required for mobile:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` (or `EXPO_PUBLIC_SUPABASE_KEY`)

Restart Expo after changing env vars: `npx expo start -c`.

## Project structure

```
app/           Expo Router screens (tabs, auth, admin, seller)
components/    UI, feed, profile, verification
hooks/         Data and auth hooks
stores/        Zustand stores
lib/           Supabase client, services, repositories
types/         Shared TypeScript types
supabase/      Schema and seed SQL
web/           Gebeya marketing + browse web client
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run typecheck` | TypeScript check (mobile) |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |
| `npm test` | Jest (mobile) |

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — layers, data flow, auth gates
- [CONTRIBUTING.md](CONTRIBUTING.md) — branch naming, commits, local checks

## Database

Apply `supabase/schema.sql` in the Supabase SQL editor, then optionally run `supabase/seed.sql` for demo data.

## License

Private — portfolio / demonstration project.
