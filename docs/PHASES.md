# Phases

The single source of truth for **what to build next**.

Rules:
- Work only on the **current phase**. If asked for something from a later phase,
  say so and stop.
- A phase ends when every box is ticked **and** its exit criterion is met.
- Tick boxes as you go, in the same commit as the work.
- The **schema is the one exception**: every table is defined up front (D13).
  A table existing is not permission to build the feature over it.

**Current phase: 6**

---

## Phase 0 — Configuration

Goal: a repo that builds, lints, types, tests, and talks to a database.

- [x] `pnpm create` TanStack Start app, TypeScript strict
- [x] Biome configured (lint + format), `pnpm lint` / `pnpm format`
- [x] Tailwind v4 wired, `src/styles/app.css` with the `@theme` block from `docs/DESIGN-SYSTEM.md`
- [x] shadcn/ui initialised, pointing at the theme tokens (not default palette)
- [x] Neon project created; connection string in `.env`, validated with Zod in `src/env.ts` (originally Supabase, migrated per D26)
- [x] Drizzle installed; `db/client.ts`; `db:bootstrap` / `db:generate` / `db:migrate` / `db:studio` scripts
- [x] `src/db/bootstrap.ts`: `pg_trgm`, `unaccent`, immutable `norm(text)` — applied through the ORM, no hand-written SQL (D12)
- [x] Full Drizzle schema per `docs/DATA-MODEL.md`, one file per domain group (D13)
- [x] Initial migration generated with `pnpm db:generate` — 13 tables, reviewed not edited
- [x] Folder skeleton per `docs/ARCHITECTURE.md` (`features/`, `shared/`, `db/`, `routes/`)
- [x] i18n scaffold: English + French catalogs split per functionality, typed `t()`, `LocaleProvider` (D11)
- [x] TanStack Query client wired into the router
- [x] Vitest + Playwright installed, one real smoke test each
- [x] GitHub Actions: typecheck → lint → test → build (`.github/workflows/ci.yml`)
- [x] `AGENTS.md` and `.agents/rules/` committed
- [x] `pnpm db:setup` applied — 13 initial tables (now 14), 3 trigram/expression indexes, `norm()` verified end to end (migrated to Neon per D26)

**Exit:** met. `pnpm typecheck && pnpm lint && pnpm test` green, e2e green, and
the schema applied cleanly to Postgres (now Neon, D26). The page renders with `bg-surface`.

**Phase 0 closed.**

---

## Phase 1 — Auth & household

Goal: two accounts, one household, provably isolated.

- [x] Drizzle schema: `profiles`, `households`, `householdMembers`, `householdInvites` — defined in Phase 0 (D13)
- [x] Auth: email + password + Google OAuth (D14 → D25 → migrated to Neon Auth per D26)
- [x] `requireUser()` — session → userId, throws if anonymous
- [x] `ensureProfile()` on first authenticated request
- [x] `requireHousehold(householdId) → Ctx` — the guard
- [x] Service: `createHousehold(name)` — inserts household + owner membership + 4 seed collections, in one transaction
- [x] Service: `createInvite(ctx, email?, role)` — admin only
- [x] Service: `acceptInvite(code)` — validates expiry and single use
- [x] Routes: login, onboarding (create or join), household switcher
- [x] `AppShell` + `EmptyState` components
- [x] Tenancy + invite rules covered by `household.db.test.ts` (8 tests, opt-in via `TEST_DATABASE_URL` — D15)

**Exit:** met. The guard was verified by deliberately deleting two `where`
clauses — both failed the suite loudly, both restored. Beyond that, the real
check is signing in and creating a household, which works.

---

## Phase 2 — Products, collections, pantry

Goal: your real kitchen is in the app, and logging is fast.

- [x] Schema: `products`, `productAliases`, `collections`, `collectionProducts`, `pantryItems` — defined in Phase 0 (D13)
- [x] Generated `nameNorm` / `aliasNorm` columns + GIN trigram indexes — defined in Phase 0 (D13)
- [x] Seed the global catalog (food + cleaning + hygiene, with shelf lives and `isStaple`)
- [x] `searchProducts(ctx, query, kind?)` — trigram over names and aliases
- [x] Service: expiry computation from shelf-life defaults, overridable
- [x] Pantry list, filtered by collection
- [x] `StatusBadge` — the single source of truth for status colour
- [x] `ProductRow` — status is an always-visible three-way switch (`StatusSegmented`), not a swipe drawer: hidden unlabelled icons were undiscoverable, and the reveal width never matched the number of buttons
- [x] `QuickAddSheet` — search, recents, one-tap add
- [x] Collection CRUD + assign products to collections
- [x] In-shop search screen: type → have / low / out, instantly

**Exit:** met. Global catalog seeded with staples and aliases (Sim, Fleurial, Le Berbère, etc.). Trigram search, expiry derivation, StatusBadge, collection-filtered pantry with an always-visible stock switch (the swipe drawer was replaced by decision, see `ProductRow` above), QuickAddSheet (≤ 2 taps), collection CRUD, and in-shop stock check all delivered and verified.

---

## Phase 3 — Recipes & readiness

Goal: the core loop works.

- [x] Schema: `recipes`, `recipeIngredients` — defined in Phase 0 (D13)
- [x] Manual recipe entry: title, prep time, free-text ingredient lines
- [x] Ingredient → product mapping UI (trigram candidates, confirm, write alias)
- [x] Service: `getHouseholdReadiness(ctx, { maxMinutes? })` — **one query**
- [x] Verdict logic incl. staples, optional ingredients, expired, unknown
- [x] "Tonight" screen: favourites first, ready → almost → no
- [x] `RecipeCard`, `MissingList`
- [x] `getMissingForRecipe` + `addMissingToShopping` (one tap)
- [x] Shopping list screen: check off, checked items update pantry to `in_stock`
- [x] Test: readiness verdicts for staples, optional, expired, unmapped — this one earns a test, a wrong verdict looks exactly like a right one

**Exit:** it correctly tells you what to buy on the way home, twice in a row, with real data. Readiness is a single round trip — verify in the query log.

---

## Phase 4 — Offline

Goal: works on the commute.

- [x] `vite-plugin-pwa`, installable, valid app icons (incl. padded maskable icon), safe-area handling, font runtime caching, duplicate precache removed
- [x] `persistQueryClient` + `idb-keyval`
- [x] Tonight screen and pantry render from cache on cold start, no network
- [x] Mutation queue with replay on reconnect (last-write-wins)
- [x] Offline banner in `AppShell`
- [x] Airplane-mode check of the tonight screen (by hand, or Playwright if it is quicker)

**Exit:** open the app in airplane mode, see your recipes, mark something used, reconnect, and the change lands.

---

## Phase 5 — Input friction

Goal: adding things stops being work.

- [x] `BarcodeDetector` with `@zxing/browser` fallback, `ScannerSheet`
- [x] OpenFoodFacts lookup → prefill name, brand, category, image
- [x] Recipe import from URL: **JSON-LD `schema.org/Recipe` first**
- [x] LLM fallback for unstructured recipe text (server route, Zod-validated output)
- [x] Alias confirmation flow writes `productAliases` on every confirm
- [x] Rate limiting + error states on both import paths
- [x] Language switcher in the navbar, English ⇄ French (added on request, outside the original plan — D21)

**Exit:** a recipe goes from URL to mapped ingredients in under 30 seconds, and scanning a product adds it without typing.

---

## Phase 6 — Proactive

Goal: the app tells you before you have to ask.

- [x] Expiry badges and a "à consommer" screen
- [x] Scheduled job (Vercel/Cloudflare Cron → authenticated route)
- [x] Morning digest: tonight's ready recipes + expiring items
- [x] Delivery channel: Telegram, per member, sent daily at 08:00 UTC (09:00 Algiers) by `/api/cron/digest` (D23, D24)
- [x] Per-household notification preferences and quiet hours


**Exit:** you get one useful message a day that you don't want to turn off.

---

## Backlog — not scheduled

- [x] Waste statistics (`consumption_log` tracking for `opened` / `finished` / `wasted`, rolling 7/30/90-day stats in `ConsumeSoonView`)
- [x] "What can I cook with what I have?" (generative via Anthropic Messages API — D27, expiring-first prioritization, save to recipes from `TonightView`)
- [x] Smart collections (saved filters via `collections.filter` JSONB)
- [x] Recipe folders (`collectionRecipes` typed join table, folder filter chips in `RecipeList`)
- [x] Multi-household product sharing (`product_shares` join table, membership verified on both households)
- [x] Unit-aware quantity tracking (optional `g`/`kg`/`ml`/`cl`/`l`/`pcs` conversion & non-blocking recipe comparison)

Remaining (not started):
roles beyond owner/member
