# Decisions

Append-only. Each entry: what, why, what it costs. **Read before proposing an
alternative library or pattern.** If you think a decision is wrong, say so and
cite the cost — do not silently work around it.

---

### D1 — TanStack Start over Next.js
The app is offline-first. Next's App Router centres on RSC, where the server owns
the tree; building an offline shell means marking nearly everything `"use client"`,
paying RSC's complexity for none of its benefit. Start is client-first with server
functions when needed. Vite's dev loop is faster and `vite-plugin-pwa` is a
smoother service-worker story than Serwist on Next.
**Cost:** younger ecosystem, fewer answers when stuck at 23:00.

### D2 — Drizzle over Prisma
The schema needs generated columns, GIN trigram indexes with operator classes,
enums, and partial indexes. Prisma's DSL can't express most of it without
`Unsupported()` types, which makes the schema lie about the database. Drizzle's
schema is TypeScript and produces readable SQL.
**Cost:** pre-1.0, occasional breaking changes.

### D3 — Drizzle only; no supabase-js queries, no RPC, no Edge Functions
One data access path is simpler to reason about, test, and type. Postgres
functions and triggers move to TypeScript services where they are unit-testable.
Supabase is used as **Postgres + Auth only**.
**Cost:** see D4.

### D4 — No RLS; the application enforces tenancy
Follows from D3: Drizzle connects over a direct connection that bypasses RLS, so
policies would be dead code giving false confidence. Tenancy is enforced by the
`Ctx` guard.
**Cost:** a forgotten `where` clause is a cross-tenant leak with no backstop.
**Mitigation:** query functions take `Ctx`, never a raw id, so forgetting the
check is a compile error rather than a leak. Revisit if a second client (mobile
native, public API) ever appears. See D15 on how far the tests go.

### D5 — Status over quantity
`in_stock` / `low` / `out`, with quantity optional. Precise quantity tracking is
the documented reason pantry apps get abandoned.
**Cost:** cannot answer "do I have enough flour for this?". Accepted.

### D6 — Staples assumed present
Salt, oil, pepper, water flagged `is_staple` and treated as `have` unless
explicitly marked out. Without this, every recipe reports unmakeable and the
core feature is worthless.
**Cost:** occasional wrong "ready" verdict. Far better than the alternative.

### D7 — Products, not ingredients
The catalog holds cleaning and hygiene products too. Recipes reference the edible
subset, enforced in the service layer.
**Cost:** one more concept (`kind`) in the model.

### D8 — Collections are typed join tables, not polymorphic
`collection_products` with real FKs, rather than one table with
`item_type` + `item_id`. Postgres cannot enforce a polymorphic FK, so the
"flexible" version silently permits orphan rows.
**Cost:** a second join table if recipe folders are added later. Fine.

### D9 — Magic link + Google OAuth, no passwords
Fewer flows to build (no reset, no rotation), better security than any password
policy we would write.
**Cost:** dependent on email deliverability.

### D10 — Tailwind v4 CSS-first theming
Tokens live in `@theme` in `src/styles/app.css`. There is no `tailwind.config.js`.
**Cost:** most tutorials online still show v3 config. Ignore them.

### D11 — English UI, zero-dependency typed i18n
UI copy is English, not French. Strings are not inline in components: they live in
`src/shared/i18n/messages/<locale>/<namespace>.ts` — split by locale, then one file
per functionality — and are read through `t()`, with plurals handled by
`Intl.PluralRules` and the locale supplied by `LocaleProvider`. Keys are typed from
the English catalog, so a typo is a compile error rather than a blank label, and
each French file is typed against its English counterpart so a missing translation
fails the build. French is written but English is what renders; switching is a
`LocaleProvider` prop, not a migration.
No i18n library: `i18next` brings namespaces, lazy loading and a backend plugin
system we would not use, and its keys are untyped without extra codegen. The
platform already ships plural, date and number formatting via `Intl`.
**Cost:** no message extraction tooling, no ICU syntax beyond `{placeholder}`.
If a translator workflow ever appears, the swap is contained to `translate.ts`
and the catalog files — every call site already goes through `t()`.

### D12 — No hand-written SQL; DDL that Drizzle cannot express runs through the ORM
Supersedes the earlier "one custom migration written by hand" exception.
Migrations are produced only by `pnpm db:generate` from `src/db/schema/`. The two
extensions and the immutable `norm()` are declared as Drizzle `sql` statements in
`src/db/bootstrap.ts` and applied with `pnpm db:bootstrap`, which runs over the
direct connection before the first migration. Every statement is idempotent, so
re-running is a no-op, and the module is unit-testable without a database.
**Cost:** a fresh environment needs two commands, not one — `pnpm db:setup` wraps
them in the required order, because generated columns cannot be created before
`norm()` exists.

### D13 — Schema first, migration second
All tables in `docs/DATA-MODEL.md` are defined in `src/db/schema/` — one file per
domain group — before any migration is generated. Generating per-phase would mean
a chain of small migrations that each rewrite indexes on tables the previous one
just created, and a schema that reads as a diff history rather than a model.
The schema is declarative and costs nothing until a feature queries it.
**Cost:** `src/db/schema/` describes more than the current phase uses. Read
`docs/PHASES.md`, not the schema, to know what to build.

### D14 — Supabase Auth through `@supabase/ssr`, sessions server-side only
Magic link and Google OAuth run entirely on the server: `createServerClient` is
bound to the request's cookies, the PKCE code is exchanged in a server function,
and tokens land in httpOnly cookies. No Supabase key or client ever reaches the
browser bundle, so there is no `VITE_`-prefixed auth config.
Sessions are read with `getUser()`, never `getSession()` — the latter trusts a
cookie the client could have written, and every tenancy decision hangs off that
user id (D4). D3 still holds: this client is touched for auth and nothing else,
and there is not one `.from()` call in the codebase.
**Cost:** every auth check is a round trip to the auth server rather than a local
JWT decode. Correct beats fast here.

### D15 — Tests are a backstop, not a regime; database tests are opt-in
This is a one-person project for its own author, and real usage is the primary
test. Tests are written for logic that fails *silently* — a wrong answer that
looks right — and for nothing else. `norm()` mangling every product name, an
invite accepted twice, an expiry off by a day: those are invisible until they
have done damage. A button that does not render is not.

`pnpm test` runs in about a second and needs no infrastructure. The database
tests live in `*.db.test.ts` and `describe.skipIf` themselves unless
`TEST_DATABASE_URL` points at a throwaway Postgres, so there is no Docker, no
container lifecycle and nothing to start before working.

An earlier version of this decision mandated Testcontainers and a 26-test
adversarial matrix over every query function. That was insurance against
cross-tenant leaks in a product with exactly one tenant, and the setup cost more
than the risk. Eight tests remain, including one cross-household check kept
because `PRODUCT.md` expects a second person eventually.
**Cost:** the tenancy guard is only verified when you opt in. The `Ctx` type,
not the suite, is what actually prevents the leak.

`prepareTestDatabase` refuses any host that is not obviously local unless
`TEST_DATABASE_ALLOW_REMOTE=1` is set. `resetDatabase` truncates every table, and
`DIRECT_URL` sits in `.env` within easy reach — pointing the suite at the real
project wipes the household, the pantry and the seeded catalog. That happened
once; the guard is a positive allowlist rather than a comparison against the
app's own URLs, because Vitest does not load `.env` and so has nothing to
compare against.

### D16 — Features expose two surfaces: `index.ts` and `server.ts`
`index.ts` is client-safe — server *functions* (whose handlers the bundler
strips) and types. `server.ts` holds plain server-side functions like
`requireHousehold`, which the bundler cannot strip and which would otherwise drag
`@tanstack/react-start/server` into the browser bundle through a barrel import.
Vite's import-protection catches this, but only at build time and only once
something imports it.
**Cost:** two entry points per feature instead of one. The rule stays the same —
never reach into another feature's internals; now there are two doors, not one.

### D17 — DESIGN.md is the art direction; `app.css` is its implementation
`DESIGN.md` defines the visual language: oat canvas, white pillowed cards,
capsule badges, warm status colours, 48px thumb targets. It is adopted in full,
with three translations, because it was written against a different stack than
the one we have:

- Its §6.1 `tailwind.config.js` and §6.2 `@tailwind base/components/utilities`
  are Tailwind **v3**. We are v4 CSS-first (D10), so every value lives in
  `@theme` in `src/styles/app.css` instead. Same colours, no config file.
- Its examples use raw hex in components (`bg-[#E3EFE7]`), which the design-system
  rule forbids for good reason — twelve components hardcoding a status colour is
  twelve edits and three misses. Each hex became a semantic token
  (`bg-status-have-soft`), so the value appears exactly once in the codebase.
- Its §3 names Plus Jakarta Sans as an example of "clean geometric modern sans
  with warm humanist letterforms". Google Sans and Ubuntu satisfy that
  description and were already chosen and loading, so they stay.

`DESIGN.md` never mentions dark mode. Rather than drop a working theme or
silently invent one, dark became **opt-in**: light is the default, and a
`ThemeToggle` writes `data-theme` on `<html>`, persisted to `localStorage` and
re-applied before first paint by a tiny inline script so a dark-mode user never
sees an oat flash.
**Cost:** two sources for the visual language. `DESIGN.md` is the intent,
`app.css` is the truth; when they disagree, `app.css` wins and `DESIGN.md`
should be corrected.

### D18 — PWA, offline persistence and the drawer library
Phases 2–4 added four runtime dependencies. Three were already prescribed:
`vite-plugin-pwa`, `idb-keyval` and `@tanstack/react-query-persist-client`
implement the offline plan in `ARCHITECTURE.md`. The fourth, **`vaul`**, arrives
with shadcn's `drawer` and is what the bottom sheets are built on; it is a
dependency of a registry component rather than a direct choice, and replacing it
means replacing `drawer`.

Two things about the offline setup are not obvious and must not be "simplified"
away:

- **The service worker is registered manually** (`shared/lib/register-sw.ts`).
  `vite-plugin-pwa`'s `injectRegister: "auto"` patches a built `index.html`;
  TanStack Start renders the document at request time and emits none, so
  auto-registration silently does nothing. For the same reason `navigateFallback`
  is null — `createHandlerBoundToURL("/")` would throw `non-precached-url` — and
  documents are cached network-first at runtime instead.
- **Mutation defaults are registered before the persister restores.** A mutation
  paused offline is dehydrated to IndexedDB, but a dehydrated mutation carries no
  `mutationFn`; without `setMutationDefaults` keyed the same way, `hydrate()`
  restores it and it never runs. `resumePausedMutations()` is called once the
  restore resolves.
**Cost:** any mutation that must survive a reload has to be given a
`mutationKey` and a registered default. Ordinary online-only mutations do not.

### D19 — Learned aliases are household-scoped; seeded ones are global
`product_aliases.householdId` is nullable, exactly like `products.householdId`:
**NULL is a seeded alias every household matches on**, a value is one a household
taught by confirming an ingredient mapping. Unique is
`(householdId, productId, aliasNorm)` with `NULLS NOT DISTINCT` so the seeded
rows still dedupe, and both trigram searches filter
`household_id is null or household_id = ctx`.

Before this, every confirmed mapping wrote a global row. One household mapping
"spaghettis" changed what every other household's search returned, with nothing
to indicate it — a search returning one extra product looks like a search
working. `insertProductAlias` now takes a `Ctx` like every other
household-scoped write, so the omission is a compile error rather than a leak.

Aliases are written from the cleaned search term, never the raw ingredient line:
`"400 g de spaghettis"` would never trigram-match a later search for
`"spaghettis"`, so the learning layer was storing noise.
**Cost:** two households confirming the same synonym store two rows. That is the
point — the alternative is one household deciding for everyone.

### D20 — The recipe-import LLM fallback goes through OpenRouter
Phase 5's unstructured-recipe fallback calls a model through OpenRouter's
OpenAI-compatible HTTP API, configured by `OPENROUTER_API_KEY` and
`OPENROUTER_MODEL` in `src/env.ts`. It is a plain `fetch` from a server route —
no SDK dependency — and its output is parsed with Zod before anything touches
the database, like any other boundary. One key and one endpoint cover every
provider, so the model is an env var, not a code change.

The key is **optional on purpose**. JSON-LD `schema.org/Recipe` is tried first
and handles most recipe sites; it must keep working with no key configured. An
absent key disables the fallback — the import reports "no structured recipe
found" — rather than failing the app at boot.
**Cost:** a third party between us and the model provider — one more outage
surface, and its per-request margin on top of the model's price. Prompts carry
recipe text only, never household data.

### D21 — The UI language is a per-device cookie, switched from the navbar
D11 wrote French but rendered English. `LocaleToggle` now switches between the
two, and the choice is a cookie (`smart-pantry-locale`), not `localStorage` like
the theme: copy is rendered on the server, so the server must know the locale
before the first byte. A theme can be patched in by an inline script before
paint; a page of text cannot.

The root route resolves `cookie ?? profile.locale ?? "en"`. The cookie is read
through `createIsomorphicFn` — the request's `Cookie` header on the server,
`document.cookie` in the browser — so a switch is `router.invalidate()` with no
round trip, and works offline. Do **not** wrap the server read in a
`createServerFn`: one that is only ever called from the server branch is never
registered with the client manifest, and SSR fails with "Server function info not
found". `createHouseholdFn` seeds collection names from the same cookie, so a
French user does not get "Fridge" and "Pantry".

The toggle does not write `profiles.locale`: it lives in `shared/ui` and may not
import a feature's server functions, and a per-device choice matches the theme.
**Cost:** the profile's locale goes stale once someone switches. Phase 6's digest
is sent with no cookie to read, so it must decide which one it trusts — most
likely by having the toggle write the profile after all.

### D22 — Barcode scanning: native `BarcodeDetector` with `@zxing/browser` fallback
The camera barcode scanner prefers the browser's native `BarcodeDetector` API when available (`'BarcodeDetector' in window`), which is hardware-accelerated and requires no WASM or JS decoding overhead. Browsers lacking native support (e.g. desktop Firefox, older Safari) fall back to `@zxing/browser`. OpenFoodFacts API is queried via a server function with a required User-Agent header, bypassing CORS and rate limiting.
**Cost:** `@zxing/browser` adds ~100kB to the client bundle (lazily loaded on demand when scanning).


### D23 — The digest goes to Telegram, per member, from an hourly job
**Channel.** Telegram over email and WhatsApp. Email needed an address we do not
store (it lives in Supabase Auth) and a sending domain. WhatsApp's Business API
needs a Meta business account, a dedicated number, and pre-approved templates
for any message the app sends first — which a morning digest always is — and
charges per message. Telegram is free, lands as a phone notification, takes
plain text, and is plain HTTP to the Bot API: no dependency.

**Recipients.** Each member links their own chat (`profiles.telegramChatId`);
the digest goes to every linked member of a household with it switched on,
each in their `profiles.locale`. `LocaleToggle` therefore now also writes the
profile on signed-in pages, through an `onChange` prop, which closes the gap
D21 left. Linking is a one-time code in a `t.me/<bot>?start=<code>` deep link,
valid 15 minutes and claimed by a single UPDATE so it cannot be used twice.
The webhook (`/api/telegram/webhook`) only acts on requests carrying
`TELEGRAM_WEBHOOK_SECRET` in `X-Telegram-Bot-Api-Secret-Token`, and answers
200 to everything Telegram sends, since a non-2xx makes it redeliver for hours.

**Timing.** The job runs hourly and sends on the first run at or after the
household's `digestTime`, in its `timezone` (`isDigestDue`). It records the
household-local date in `lastDigestSentOn`, so later runs, a retried run, or a
scheduler that fires more often cannot send twice, and a missed run sends late
rather than never. A day is recorded once **anyone** received it; if every send
failed, nothing is recorded and the next run retries. Quiet hours no longer
apply to the digest — the household chose its time — only to expiry alerts.

**Setup.** `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` and
`TELEGRAM_WEBHOOK_SECRET` in the environment (all optional; without them the
card says Telegram is not set up), then `pnpm telegram:webhook` once per
deployment URL. Hourly needs a scheduler that allows it: Vercel's free plan
runs crons at most daily, so either Vercel Pro (`vercel.json` schedule
`0 * * * *`) or an outside scheduler calling `GET /api/cron/digest` with
`Authorization: Bearer $CRON_SECRET`.

`features/auth` now follows D16 strictly: `index.ts` holds server functions and
types only, and `requireUser`, `getCurrentUser`, `ensureProfile` and
`readLocaleCookie` moved to `server.ts`. The first client page to import from
the barrel (for `updateProfileLocaleFn`) dragged the Supabase server client into
the browser bundle, and import protection failed the build.
**Cost:** one more third party on the critical path of the feature, and a member
who never opens Telegram never gets a digest. `householdNotificationPreferences`
still has `deliveryChannel` and `email` columns, unused since channel is now per
member — drop them, or use them if email ever arrives.

### D24 — The digest job runs once a day, at 08:00 UTC
D23 built the job to run hourly. We run it daily instead, at 08:00 UTC — 09:00
in Algiers, which has no daylight saving, so it is 09:00 every day of the year.
That fits Vercel's free plan, which allows only daily crons, and needs no
outside scheduler. The send logic is unchanged and still correct at any
frequency: each household gets the digest on the first run at or after its
`digestTime`, once a day.
**Cost:** with one run a day, the digest time must be **09:00 or earlier** in
Algiers. An earlier time still arrives at 09:00. A later time is never due at
the only run, so that household silently gets **nothing**. Vercel's free plan
also fires a daily cron anywhere within its hour, so delivery is 09:00–10:00.
If a later hour, or households in other zones, ever matter, run hourly —
Vercel Pro (`0 * * * *`) or an outside scheduler — and nothing else changes.

### D25 — Email + password instead of magic links; no confirmation email
Supersedes the "no passwords" half of D14 and `AGENTS.md`. Magic links made
every sign-in depend on an email arriving, and the free Supabase project's
built-in mailer allows only a few emails an hour: a second sign-in attempt, or a
second person, hit "too many emails" and was stuck. Sign-up now takes first
name, last name, email and password; `auth.signUp` returns a session at once,
and log-in is `auth.signInWithPassword`. Supabase sends no email at all.
Google OAuth stays, unchanged. Everything after sign-in — the httpOnly session
cookies, `getUser()`, `requireHousehold` — is untouched; only how a session
is obtained changed.

This needs **"Confirm email" turned off** in the Supabase dashboard
(Authentication → Providers → Email). With it on, `signUp` returns a user but
no session and sends a confirmation email; `signUpWithPassword` reports that as
`error.emailNotConfirmed` rather than looking like a sign-up that did nothing.
The name goes into `user_metadata.full_name`, which `getCurrentUser` already
reads, so password and Google accounts get a display name the same way.
Wrong password and unknown email return the same message, so the form does not
reveal which addresses have accounts.

Not a home-made auth system: password hashing, sessions and rate limiting stay
Supabase's. No dependency added.
**Cost:** nobody proves they own their email. Anyone can sign up as any
address — including one an invite was issued to, though they still need the
invite code, which stays the real secret. There is no "forgot password" flow:
a reset is done from the Supabase dashboard (or Supabase's reset email, rare
enough that its rate limit does not bite). Revisit if the app ever leaves the
household.

The same change found that `features/household/index.ts` exported plain
functions from `notification-preferences-service`, which imports the database.
That put the postgres driver in the browser bundle, where it throws
`Buffer is not defined` on load: every page server-rendered, then no button
worked, in production too. The barrel now exports the type only (D16), and the
e2e smoke test fails on any browser error on `/` and `/login` — the build
passing is not evidence the app works.

### D26 — Migrated database and auth from Supabase to Neon (Lakebase Postgres + Managed Better Auth)
Both Postgres and Auth moved to Neon project `smart-pantry` (`aws-eu-central-1`,
Postgres 18), starting from a fresh database (`pnpm db:setup && pnpm db:seed`).
`neon.ts` declares `auth: true` only — no Data API, because all data access
remains Drizzle-only (D3). Auth uses `@neon/auth/server` (`createAuthServer` +
`processAuthMiddleware`) wrapped behind the existing server-only auth layer in
`src/features/auth/server/`, keeping httpOnly cookies, `getCurrentUser()`,
`requireHousehold()`, and zero auth secrets/URLs in the browser bundle. Email
verification stays off on the branch (`require_verification: false`), matching
D25. `DIRECT_URL` is replaced by `DATABASE_URL_UNPOOLED` to match `neon env pull`.
**Cost:** Google OAuth currently uses Neon's shared dev keys; production needs
its own Google OAuth credentials and trusted domain added via
`neon neon-auth domain add <origin>`. `NEON_AUTH_COOKIE_SECRET` (32+ chars) must
be set in deployment env vars.

### D27 — Switched LLM calls from OpenRouter to Anthropic Messages API directly
Supersedes D20. Both the unstructured recipe-import fallback and generative
"what can I cook with what I have?" ideas now call
`https://api.anthropic.com/v1/messages` directly via a plain `fetch` wrapper
(`src/features/recipes/services/anthropic-client.ts`, no SDK dependency),
configured with `AI_KEY_ANTHROPIC`, optional `ANTHROPIC_WORKSPACE_ID` (required
for org-scoped keys), and `ANTHROPIC_MODEL` (defaults to `claude-sonnet-5-6`).
`temperature` is omitted because Claude 5.6 deprecates it.
**Cost:** single provider instead of OpenRouter routing, in exchange for no
third-party intermediary and direct workspace-scoped authentication.
