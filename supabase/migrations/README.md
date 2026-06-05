# Supabase migrations

Apply migrations in order via the Supabase SQL editor or CLI:

```bash
# With Supabase CLI linked to your project:
supabase db push
```

| File | Description |
|------|-------------|
| `001_initial.sql` | Core tables, RLS policies, triggers (mirrors `schema.sql`) |

For new environments, run `001_initial.sql` then optional `../seed.sql` for demo data.
