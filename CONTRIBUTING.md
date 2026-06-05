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

## Local checks

Before opening a PR:

```bash
npm run typecheck
npm run lint
npm test
cd web && npm run build && npm test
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
