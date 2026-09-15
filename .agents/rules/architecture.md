# Rule: architecture

Always applies. Read `docs/ARCHITECTURE.md` for the full rationale.

## Feature-based, not type-based

Code is grouped by **feature**, never by technical type.

```
src/
  features/
    pantry/
      ui/            components for this feature only
      queries/       TanStack Query hooks
      server/        server functions
      db/            Drizzle query functions
      schema.ts      Zod schemas
      types.ts
    recipes/
    collections/
    household/
    auth/
  shared/
    ui/              design-system components used by 2+ features
    lib/             pure utilities
    hooks/
  db/
    schema/          Drizzle tables — one file per domain group
    migrations/      GENERATED. Never edit.
    client.ts
  routes/            TanStack Start file routes — thin
```

**No `components/`, `hooks/`, `utils/` at the top level.** Those are type-based
buckets and they rot.

## Layer contract

| Layer | Location | May import from | Must never |
|---|---|---|---|
| UI | `features/*/ui`, `shared/ui` | `queries/`, `shared/` | touch `db/`, fetch data |
| Query | `features/*/queries` | `server/` | contain business rules |
| Server | `features/*/server` | `db/`, `shared/lib` | import React or any UI |
| DB | `features/*/db`, `db/` | `db/schema` | contain business rules |

A violation of this table is a bug, not a style preference.

## Cross-feature imports

A feature may import from `shared/`. A feature may **not** import from another
feature's internals.

If feature A needs something from feature B, either:
- promote it to `shared/`, or
- expose it from B's `index.ts` as a deliberate public surface.

Never reach into `features/recipes/db/queries.ts` from `features/pantry/`.

## Tenancy guard — non-negotiable

```ts
type Ctx = { userId: string; householdId: string; role: MemberRole };

// The ONLY constructor. Verifies membership. Never trusts client input.
export async function requireHousehold(householdId: string): Promise<Ctx>;
```

- Every server function for household data starts with `requireHousehold()`.
- Every DB query function that touches household data takes `ctx: Ctx`.
- **Never** a bare `householdId: string` parameter in a query function.

There is no RLS. If you forget a `where` clause, data leaks. The `Ctx` type
exists so that forgetting becomes a compile error.

## Server functions

- One server function per file, named after what it does.
- Signature: validate input with Zod → `requireHousehold` → call service → return.
- Business logic lives in a service function that is unit-testable without HTTP.
- Return plain serialisable objects. No Drizzle row objects leaking to the client.

## Where does new code go?

1. Is it used by 2+ features? → `shared/`
2. Does it render? → `features/<x>/ui/`
3. Does it cache or invalidate? → `features/<x>/queries/`
4. Does it need auth or run on the server? → `features/<x>/server/`
5. Does it write SQL? → `features/<x>/db/`

If none fit, ask. Do not invent a new top-level folder.
