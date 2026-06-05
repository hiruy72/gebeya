# Contributing to Gebeya

## Branch naming

| Prefix | Use |
|--------|-----|
| `feature/` | New functionality |
| `fix/` | Bug fixes |
| `chore/` | Tooling, docs, repo maintenance |
| `refactor/` | Code structure without behavior change |
| `test/` | Test-only changes |

Example: `feature/post-edit`, `chore/repo-foundation`.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add post soft delete for sellers
fix: handle missing Supabase key in dev
docs: document onboarding gate in ARCHITECTURE
test: cover feedService pagination
chore: add Prettier config
```

One logical unit per commit. Avoid `fix`, `update`, or `WIP` without scope.

## Getting started as a contributor

1. Fork the repo and clone your fork.
2. Add the upstream remote: `git remote add upstream https://github.com/hiruy72/gebeya.git`
3. Copy `.env.example` → `.env` and add Supabase keys (ask a maintainer if you need a shared dev project).
4. Install dependencies: `npm install` and `cd web && npm install`.

You can run quality checks **without installing Node** via Docker:

```bash
npm run docker:checks
```

To preview the web client in Docker:

```bash
npm run docker:web:dev   # development
npm run docker:web       # production build on :3000
```

## Local checks

Before opening a PR (native Node or Docker):

```bash
npm run typecheck
npm run lint
npm test
cd web && npm run build && npm test

# or
npm run docker:checks
```

## Code style

- TypeScript strict mode; no `any` unless unavoidable at boundaries.
- Hooks and screens call **services**, not repositories directly.
- Match existing import style and file layout under `lib/`, `components/`, `app/`.

## Pull requests

1. Branch from `main`.
2. Keep PRs focused on one story (one feature branch ≈ one PR).
3. Ensure CI is green.
4. Update `ARCHITECTURE.md` if you change layer boundaries.
