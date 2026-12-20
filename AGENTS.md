# AGENTS.md — read this before doing anything

Pantry app. Household inventory + "can I cook this tonight?".
This file is the entry point. It is short on purpose. Follow the routing table
below and open the referenced document **before** writing code.

---

## Read-first protocol

Before any task, in this order:

1. Read this file fully.
2. Open the doc(s) the routing table points to for the task at hand.
3. Check `docs/PHASES.md` — confirm the task belongs to the **current phase**.
   If it does not, say so and stop. Do not build ahead.
4. Check `docs/COMPONENTS.md` before creating any component.
5. Check `docs/DECISIONS.md` before proposing a different library or pattern.

If a task conflicts with a rule here, **stop and ask**. Do not silently deviate.

---

## Routing table

| Task | Read first |
|---|---|
| Anything at all | this file + `.agents/rules/*` |
| Why does this app exist / what should it do | `docs/PRODUCT.md` |
| Tables, columns, queries, readiness logic | `docs/DATA-MODEL.md` |
| Any UI work | `docs/DESIGN-SYSTEM.md` + `docs/COMPONENTS.md` |
| What to build next | `docs/PHASES.md` |
| "Should we use X instead?" | `docs/DECISIONS.md` |

---

## Stack — do not substitute

TanStack Start (Vite) · React · TypeScript strict · Tailwind v4 · shadcn/ui ·
TanStack Query · TanStack Form · Zod · Drizzle ORM · PostgreSQL (Supabase-hosted) ·
Biome · Vitest · Playwright · pnpm

Auth: Supabase Auth — email + password with no confirmation email, plus Google
OAuth (D25). Supabase sends no email; do not reintroduce magic links.
UI language: **English** by default, **French** via the navbar `LocaleToggle` (D21),
both from a zero-dependency typed catalog in `shared/i18n`.
Strings live in `shared/i18n/messages/<locale>/<namespace>.ts` — never in JSX.
Adding a string means adding it to **every** locale. Do not add an i18n library — D11.
Data access: **Drizzle only.** No `supabase-js` query builder, no RPC, no Edge
Functions, no Postgres triggers, no RLS policies.

---

## The four layers

```
UI          Tailwind + shadcn — presentational only, no data fetching
Query       TanStack Query — caching, invalidation, offline persistence
Server      createServerFn — auth context, Zod validation, business logic
DB          Drizzle — the ONLY place SQL exists
```

**Each layer imports only from the layer directly below it.**

- UI never imports from `db/`.
- Server functions never import React.
- Drizzle query functions never contain business rules.

---

## Hard rules

1. **Tenancy.** Every household-scoped function takes a `Ctx`, never a raw
   `householdId: string`. `Ctx` is only constructible via `requireHousehold()`.
   There is no RLS. This guard is the only thing preventing cross-tenant leaks.
2. **Never trust the client for `householdId`.** Always re-verify membership.
3. **Validate at the boundary.** Every server function input goes through Zod.
4. **No hex colours, ever.** See `.agents/rules/design-system.md`.
   **No user-facing string literals either** — use `t()` from `shared/i18n`.
5. **Reuse before creating.** See `.agents/rules/code-style.md`.
6. **Files stay small.** 200 lines soft limit, 300 hard. Split past that.
7. **No `any`, no `as` casts to escape a type error, no `!` non-null assertion.**
8. **Never edit generated files** (`db/migrations/*`, `routeTree.gen.ts`).
9. **Never write or hand-edit SQL.** Populate `db/schema/` first, then let
   `pnpm db:generate` produce the migration. Anything Drizzle's schema language
   cannot express (extensions, `norm()`) goes in `src/db/bootstrap.ts` and runs
   through the ORM via `pnpm db:bootstrap`. See D12.
10. **Do not add a dependency** without checking `docs/DECISIONS.md` and asking.

---

## Definition of done

A task is not done until:

- [ ] `pnpm typecheck` passes
- [ ] `pnpm lint` passes (Biome)
- [ ] Logic that fails *silently* has a Vitest test — the rest is verified by using the app
- [ ] No file exceeds 300 lines
- [ ] No new colour value outside the theme tokens
- [ ] No user-facing string outside `shared/i18n/messages/`
- [ ] The relevant checkbox in `docs/PHASES.md` is ticked
- [ ] If a shared component was added, `docs/COMPONENTS.md` is updated

---

## How to respond

- Say what you're about to change and why, then change it.
- If a requirement is ambiguous, ask **one** question. Do not guess and build.
- Update the matching doc in the same commit as code changes; if a doc is wrong, fix it before continuing.
- Prefer deleting code to adding code.
- Keep `AGENTS.md` and `.agents/rules/*` concise — each file is always loaded into context and capped at 12,000 characters.
