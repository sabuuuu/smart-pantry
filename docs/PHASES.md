# Phases

The single source of truth for **what to build next**.

Rules:
- Work only on the **current phase**. If asked for something from a later phase,
  say so and stop.
- A phase ends when every box is ticked **and** its exit criterion is met.
- Tick boxes as you go, in the same commit as the work.

**Current phase: 0**

---

## Phase 0 — Configuration

Goal: a repo that builds, lints, types, tests, and talks to a database.

- [ ] `pnpm create` TanStack Start app, TypeScript strict
- [ ] Biome configured (lint + format), `pnpm lint` / `pnpm format`
- [ ] Tailwind v4 wired, `src/styles/app.css` with the `@theme` block from `docs/DESIGN-SYSTEM.md`
- [ ] shadcn/ui initialised, pointing at the theme tokens (not default palette)
- [ ] Supabase project created; connection string in `.env`, validated with Zod in `src/env.ts`
- [ ] Drizzle installed; `db/client.ts`; `db:generate` / `db:migrate` / `db:studio` scripts
- [ ] Custom migration: `pg_trgm`, `unaccent`, immutable `norm(text)`
- [ ] Folder skeleton per `docs/ARCHITECTURE.md` (`features/`, `shared/`, `db/`, `routes/`)
- [ ] Vitest + Playwright installed, one smoke test each
- [ ] GitHub Actions: typecheck → lint → test
- [ ] `AGENTS.md` and `.agents/rules/` committed

**Exit:** `pnpm typecheck && pnpm lint && pnpm test` green in CI. Empty page renders with `bg-surface`.

---

## Phase 1 — Auth & household

Goal: two accounts, one household, provably isolated.

- [ ] Drizzle schema: `profiles`, `households`, `householdMembers`, `householdInvites`
- [ ] Supabase Auth: magic link + Google OAuth
- [ ] `requireUser()` — session → userId, throws if anonymous
- [ ] `ensureProfile()` on first authenticated request
- [ ] `requireHousehold(householdId) → Ctx` — the guard
- [ ] Service: `createHousehold(name)` — inserts household + owner membership + 4 seed collections, in one transaction
- [ ] Service: `createInvite(ctx, email?, role)` — admin only
- [ ] Service: `acceptInvite(code)` — validates expiry and single use
- [ ] Routes: login, onboarding (create or join), household switcher
- [ ] `AppShell` + `EmptyState` components
- [ ] **Adversarial test suite**: user A cannot read, update, or delete anything belonging to household B. Cover every query function that exists.
- [ ] Playwright: signup → create household → invite → accept

**Exit:** the adversarial suite passes and fails loudly when a `where` clause is removed. Verify by deleting one deliberately.

---

## Phase 2 — Products, collections, pantry

Goal: your real kitchen is in the app, and logging is fast.

- [ ] Schema: `products`, `productAliases`, `collections`, `collectionProducts`, `pantryItems`
- [ ] Generated `nameNorm` / `aliasNorm` columns + GIN trigram indexes
- [ ] Seed the global catalog (food + cleaning + hygiene, with shelf lives and `isStaple`)
- [ ] `searchProducts(ctx, query, kind?)` — trigram over names and aliases
- [ ] Service: expiry computation from shelf-life defaults, overridable
- [ ] Pantry list, filtered by collection
- [ ] `StatusBadge` — the single source of truth for status colour
- [ ] `ProductRow` with swipe: mark low / mark out / open
- [ ] `QuickAddSheet` — search, recents, one-tap add
- [ ] Collection CRUD + assign products to collections
- [ ] In-shop search screen: type → have / low / out, instantly

**Exit:** your actual kitchen is logged, and it took under 20 minutes. Adding a product takes ≤ 2 taps from the home screen.

---

## Phase 3 — Recipes & readiness

Goal: the core loop works.

- [ ] Schema: `recipes`, `recipeIngredients`
- [ ] Manual recipe entry: title, prep time, free-text ingredient lines
- [ ] Ingredient → product mapping UI (trigram candidates, confirm, write alias)
- [ ] Service: `getHouseholdReadiness(ctx, { maxMinutes? })` — **one query**
- [ ] Verdict logic incl. staples, optional ingredients, expired, unknown
- [ ] "Tonight" screen: favourites first, ready → almost → no
- [ ] `RecipeCard`, `MissingList`
- [ ] `getMissingForRecipe` + `addMissingToShopping` (one tap)
- [ ] Shopping list screen: check off, checked items update pantry to `in_stock`
- [ ] Test: readiness returns correct verdicts for staples, optional, expired, unmapped

**Exit:** it correctly tells you what to buy on the way home, twice in a row, with real data. Readiness is a single round trip — verify in the query log.

---

## Phase 4 — Offline

Goal: works on the commute.

- [ ] `vite-plugin-pwa`, installable, app icons, safe-area handling
- [ ] `persistQueryClient` + `idb-keyval`
- [ ] Tonight screen and pantry render from cache on cold start, no network
- [ ] Mutation queue with replay on reconnect (last-write-wins)
- [ ] Offline banner in `AppShell`
- [ ] Playwright: airplane-mode run of the tonight screen

**Exit:** open the app in airplane mode, see your recipes, mark something used, reconnect, and the change lands.

---

## Phase 5 — Input friction

Goal: adding things stops being work.

- [ ] `BarcodeDetector` with `@zxing/browser` fallback, `ScannerSheet`
- [ ] OpenFoodFacts lookup → prefill name, brand, category, image
- [ ] Recipe import from URL: **JSON-LD `schema.org/Recipe` first**
- [ ] LLM fallback for unstructured recipe text (server route, Zod-validated output)
- [ ] Alias confirmation flow writes `productAliases` on every confirm
- [ ] Rate limiting + error states on both import paths

**Exit:** a recipe goes from URL to mapped ingredients in under 30 seconds, and scanning a product adds it without typing.

---

## Phase 6 — Proactive

Goal: the app tells you before you have to ask.

- [ ] Expiry badges and a "à consommer" screen
- [ ] Scheduled job (Vercel/Cloudflare Cron → authenticated route)
- [ ] Morning digest: tonight's ready recipes + expiring items
- [ ] Delivery channel: email or Telegram first (Web Push on iOS only reaches installed PWAs)
- [ ] Per-household notification preferences and quiet hours

**Exit:** you get one useful message a day that you don't want to turn off.

---

## Backlog — not scheduled

Waste statistics · "what can I cook with what I have?" (generative) ·
smart collections (saved filters) · recipe folders (`collectionRecipes`) ·
multi-household product sharing · unit-aware quantity tracking ·
roles beyond owner/member

Do not start any of these. Revisit after Phase 6.
