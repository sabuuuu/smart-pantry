# Smart Pantry

Household inventory and *"Can I cook this tonight?"* — mobile-first, offline-first.

## Stack

TanStack Start (Vite) · React 19 · TypeScript strict · Tailwind v4 · shadcn/ui ·
TanStack Query (persisted to IndexedDB) · Zod · Drizzle ORM · PostgreSQL (Supabase) ·
Supabase Auth (email + password, Google OAuth) · Biome · Vitest · Playwright · pnpm

## Local setup

1. Install dependencies: `pnpm install`
2. Create `.env` with:
   - `DATABASE_URL` (transaction pooler, port `6543`)
   - `DIRECT_URL` (direct/session connection, port `5432`, migrations only)
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY` (disable "Confirm email" in Supabase Auth)
   - Optional: `SITE_URL`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `CRON_SECRET`,
     `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`
3. Bootstrap & migrate database: `pnpm db:setup`
4. Seed global catalog: `pnpm db:seed`
5. Start dev server: `pnpm dev`

Optional Telegram digest webhook registration (once per deployment URL):
`pnpm telegram:webhook`

## Checks

- `pnpm typecheck` — TypeScript check
- `pnpm lint` — Biome lint & format check (`pnpm format` to fix)
- `pnpm test` — Vitest unit tests (no DB required; `*.db.test.ts` runs only when `TEST_DATABASE_URL` is set)
- `pnpm test:e2e` — Playwright smoke test
- `pnpm build` — Production build

## Documentation

Start with [`AGENTS.md`](AGENTS.md) for rules, architecture, and the routing table into `docs/`.
