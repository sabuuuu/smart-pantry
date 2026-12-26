# Smart Pantry

🥫 Smart Pantry is your pocket-sized kitchen sidekick! Keep track of what’s in your cupboards, fridge, and freezer, spot what’s running low, and discover whether tonight’s dinner is already at home—or whether you need a quick shop-stop on the way. 🍳🛒

📱 Built mobile-first, it works online or offline, and speaks both English and French. Less waste, fewer forgotten ingredients, and more “what can I cook?” confidence. ✨🥘
## Screenshots

### Desktop (Light & Dark)

| Light | Dark |
| --- | --- |
| ![Smart Pantry landing page in light mode](docs/screenshots/landing-desktop.png) | ![Smart Pantry landing page in dark mode](docs/screenshots/landing-dark.png) |

### Mobile (`390×844`)

| English | French | Sign in |
| --- | --- | --- |
| ![Smart Pantry mobile home in English](docs/screenshots/landing-mobile.png) | ![Smart Pantry mobile home in French](docs/screenshots/landing-mobile-fr.png) | ![Smart Pantry mobile login screen](docs/screenshots/login-mobile.png) |

## Features

- **Pantry & expiry tracking** — Status-first stock switch (`In stock` / `Low` / `Out`), optional unit-aware quantities, inline editing for storage location and expiry dates (with `+3d` / `+7d` / `+30d` chips), opened/sealed date rollback, instant search/filter/sort, and barcode scanning (native `BarcodeDetector` + `@zxing/browser` + OpenFoodFacts).
- **Eat first & waste stats** — Prioritized expired/urgent view with rolling 7/30/90-day waste statistics and one-tap **Undo** on waste actions (restores status and removes the `consumption_log` entry).
- **Tonight, recipes & weekly meal plan** — Ready / almost / missing verdicts with serving scaling, full recipe editing (preserving ingredient mappings), recipe folders, **I cooked this** batched pantry updates, and a 7-day meal planner with one-tap sync of missing items to the shopping list.
- **Shopping list & in-shop mode** — Offline-persisted checklist grouped by flat list, storage location (aisle proxy), or category; marking pantry items `Out` offers a one-tap **Add to list** toast action.
- **AI assistance (Anthropic Messages API, D27)**
  - Receipt / fridge photo → bulk pantry add with client-side image resize & review sheet
  - Natural-language / voice quick parsing (Web Speech API) for pantry and shopping lists
  - Generative **"What can I cook with what I have?"** meal ideas prioritizing expiring items
  - Batch ingredient auto-mapping (allow-listed, high-confidence only)
  - Missing-ingredient substitutions grounded in current pantry stock
  - Recipe import from URL (JSON-LD + LLM fallback) or pasted social captions/notes
  - **Fill my week** AI meal planner and **Auto-fill defaults** for custom products
- **Mobile-first PWA & collaboration** — Fixed bottom thumb-zone tab bar, safe-area insets, IndexedDB cache persistence, service worker, multi-household workspaces with role management (`owner` / `admin` / `member`), smart collections, custom product sharing, and Telegram morning digest with quiet hours.

## Stack

TanStack Start (Vite) · React 19 · TypeScript strict · Tailwind v4 · shadcn/ui ·
TanStack Query (persisted to IndexedDB) · Zod · Drizzle ORM · PostgreSQL (Neon) ·
Neon Auth (Managed Better Auth: email + password, Google OAuth) · Anthropic Messages API ·
Biome · Vitest · Playwright · pnpm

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
- `pnpm test:e2e` — Playwright smoke & `390×844` mobile suites (`e2e/smoke.spec.ts`, `e2e/mobile.spec.ts`)
- `pnpm build` — Production build

## Documentation

Start with [`AGENTS.md`](AGENTS.md) for rules, architecture, and the routing table into `docs/`.
