# Architecture

Rules version: `.agents/rules/architecture.md`. This is the rationale + detail.

## Layers

```
┌────────────────────────────────────────────┐
│ UI          Tailwind + shadcn              │  presentational only
├────────────────────────────────────────────┤
│ Query       TanStack Query                 │  cache, invalidation, offline
├────────────────────────────────────────────┤
│ Server      createServerFn                 │  auth, validation, business logic
├────────────────────────────────────────────┤
│ DB          Drizzle                        │  the only place SQL exists
└────────────────────────────────────────────┘
```

Each layer imports only from the one directly below. This is enforced by review,
and should be enforced by a Biome import rule once the shape settles.

### Why these boundaries

- UI stays testable and reusable because it receives data, never fetches it.
- Query is the only layer that knows about staleness, retries, and offline.
- Server is the only layer that knows about the request and the user.
- DB is swappable and unit-testable because it holds no business rules.

## Anatomy of a feature

```
features/pantry/
  ui/
    pantry-list.tsx
    pantry-item-card.tsx
    quick-add-sheet.tsx
  queries/
    use-pantry.ts            useQuery + useMutation + invalidation keys
  server/
    get-pantry.ts            createServerFn
    set-item-status.ts
  db/
    pantry-queries.ts        Drizzle only
  services/
    pantry-service.ts        business rules, no HTTP, unit tested
  schema.ts                  Zod
  types.ts
  index.ts                   the feature's public surface
```

`index.ts` is the only thing other features may import from.

## Request flow

```
Component
  → useQuery(['pantry', householdId])
    → getPantry({ householdId })            server fn
      → zod.parse(input)
      → requireHousehold(householdId) → Ctx
      → pantryService.list(ctx)
        → findPantryItems(ctx)              drizzle
```

## The tenancy guard

There is **no RLS**. Drizzle connects with a role that sees everything. The
application is the only boundary between households.

```ts
type Ctx = {
  userId: string;
  householdId: string;
  role: MemberRole;
};

export async function requireHousehold(householdId: string): Promise<Ctx> {
  const userId = await requireUser();
  const membership = await findMembership(userId, householdId);
  if (!membership) throw new ForbiddenError();
  return { userId, householdId, role: membership.role };
}
```

Every query function that touches household data has the shape:

```ts
export function findPantryItems(ctx: Ctx) {
  return db.select().from(pantryItems)
    .where(eq(pantryItems.householdId, ctx.householdId));
}
```

Never `findPantryItems(householdId: string)`. The type is the guardrail.

The `Ctx` type is the guardrail; the tests are a thin backstop, not a regime.
`household.db.test.ts` keeps one cross-household check because the day a partner
joins the household, a missing `where` stops being a private mistake.

## State ownership

| State | Owner |
|---|---|
| Server data | TanStack Query |
| URL state (filters, selected collection) | the URL |
| Ephemeral UI (open sheet, focused input) | `useState` |
| Session / current household | auth context + URL param |

No Redux, no Zustand, no global store. If something feels like it needs one,
it probably belongs in the URL.

## Offline

TanStack Query cache persisted to IndexedDB via `persistQueryClient` +
`idb-keyval`. The tonight screen renders from cache on cold start with no
network. Mutations queue and replay; last-write-wins is acceptable for v1.

## Migrations

Drizzle owns the schema end to end. **No SQL is ever written or edited by hand.**

1. Edit `db/schema/*.ts` — one file per domain group
2. `pnpm db:generate`
3. Review the generated SQL (read it; do not edit it)
4. `pnpm db:migrate`

Extensions and functions are not expressible in Drizzle's schema language, so
they are not faked with a hand-written migration. `src/db/bootstrap.ts` declares
them as `sql` statements and `pnpm db:bootstrap` applies them through the ORM
over the direct connection. It must run before the first migration, because
`products.nameNorm` is a generated column calling `norm()`. `pnpm db:setup` runs
both in order. Every statement is idempotent — see D12.
