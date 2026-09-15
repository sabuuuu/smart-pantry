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
**Mitigation:** query functions take `Ctx`, never a raw id; adversarial tests are
mandatory. Revisit if a second client (mobile native, public API) ever appears.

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
