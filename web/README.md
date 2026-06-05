# Gebeya Web

Marketing site and read-only marketplace browser for Gebeya. Shares the same Supabase project as the Expo mobile app.

## Setup

```bash
cp .env.example .env   # add VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Routes

| Path | Page |
|------|------|
| `/` | Landing — hero and value props |
| `/feed` | Public listing grid (verified sellers) |
| `/seller/:username` | Seller profile + posts |
| `/login` | Email sign-in via Supabase Auth |

## Scripts

- `npm run dev` — Vite dev server
- `npm run build` — production build
- `npm test` — Vitest unit tests
