# Gebeya Architecture

## Overview

Gebeya is a monorepo with an Expo mobile app and a Vite web client sharing one Supabase backend.

```
┌─────────────┐     ┌─────────────┐
│ Mobile app  │     │ Web client  │
│ app/ hooks/ │     │ web/src/    │
└──────┬──────┘     └──────┬──────┘
       │                   │
       └─────────┬─────────┘
                 ▼
         ┌───────────────┐
         │   Services    │  validation, composition
         └───────┬───────┘
                 ▼
         ┌───────────────┐
         │ Repositories  │  Supabase queries, row mapping
         └───────┬───────┘
                 ▼
         ┌───────────────┐
         │ lib/supabase  │
         └───────┬───────┘
                 ▼
            Supabase
```

## Layers

### Clients

- **Mobile** (`app/`, `components/`, `hooks/`) — full seller/buyer experience: feed, studio, verification, admin.
- **Web** (`web/`) — landing, public feed browse, seller profiles, email auth.

### Application layer

- **Hooks** — bind UI to services (`useFeed`, `useAuth`, `useSellerProfile`, …).
- **Stores** — Zustand for session, feed cache, notifications, follows.

### Domain layer

- **Services** (`lib/services/`) — business rules; hooks call services, not repositories directly.
- **Repositories** (`lib/repositories/`) — pure data access against Supabase tables.
- **Types** (`types/`) — `Profile`, `Post`, `FeedPost`, `VerificationRequest`, etc.

### Infrastructure

- `lib/supabase.ts` — singleton client (reads `EXPO_PUBLIC_SUPABASE_*` env vars).
- `lib/storage.ts` — image upload to Supabase Storage.
- `lib/notifications.ts` — Expo push (skipped in Expo Go).

## Auth and onboarding gates

1. **Onboarding** — `hooks/useOnboardingGate` reads AsyncStorage `@gebeya/onboarding_v1_complete`. Incomplete → `/onboarding`.
2. **Auth** — Supabase session via `hooks/useAuth` / `stores/authStore`. No session → `/(auth)/login`.
3. **Phone verify** — sellers may be routed to `/(auth)/verify-phone` after registration.

Entry redirect logic lives in `app/index.tsx`.

## Data flow (feed example)

1. `app/(tabs)/feed.tsx` renders `FeedCard` list.
2. `hooks/useFeed` calls `feedService.getForYouFeed` / `getFollowingFeed`.
3. `feedService` delegates to `feedRepository` + `followRepository` for saved/following state.
4. Repository runs Supabase `.select()` with joined `profiles`, maps rows to `FeedPost`.

## Verification

Sellers submit documents via `verificationService` → `verificationRepository`. Admins approve/reject in `app/admin/verifications.tsx`. RLS and `verification_status` on `profiles` gate feed visibility for verified sellers only (For You feed).

## Error handling

- `lib/errors/AppError.ts` — typed error codes for UI messaging.
- `components/ui/ErrorFallback.tsx` — global React error boundary fallback.

## Testing

- Mobile: Jest + React Native Testing Library (`__tests__/`, `lib/**/*.test.ts`).
- Web / pure lib: Vitest in `web/` and root `vitest` config for shared modules.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs typecheck, lint, tests, and web build on push/PR to `main`.
