# Smart Pantry

Household inventory and *"Can I cook this tonight?"* — mobile-first, offline-first.

## Stack

TanStack Start (Vite) · React 19 · TypeScript strict · Tailwind v4 · shadcn/ui ·
TanStack Query (persisted to IndexedDB) · Zod · Drizzle ORM · PostgreSQL (Neon) ·
Neon Auth (Managed Better Auth: email + password, Google OAuth) · Biome · Vitest · Playwright · pnpm

## Local setup

1. Install dependencies: `pnpm install`
2. Link to Neon (`neon link`) and apply `neon.ts` (`neon deploy`), which writes:
   - `DATABASE_URL` (pooled `-pooler`, runtime)
   - `DATABASE_URL_UNPOOLED` (direct, migrations & seeds only)
   - `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`
   - Plus set `NEON_AUTH_COOKIE_SECRET` (32+ random bytes, e.g. `openssl rand -base64 32`)
   - Required: `SITE_URL`, `AI_KEY_ANTHROPIC`, `CRON_SECRET`,
     `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`
   - Optional: `ANTHROPIC_WORKSPACE_ID` (required for org-scoped keys), `ANTHROPIC_MODEL`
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
