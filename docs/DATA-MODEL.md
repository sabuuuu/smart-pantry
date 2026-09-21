# Data model

Drizzle schema lives in `src/db/schema/`, one file per group below, all
re-exported from `index.ts`. **Every table here already exists** — the schema is
defined up front (D13). A table existing is not permission to build the feature
over it; `docs/PHASES.md` decides that.

## Enums

```
member_role       owner | admin | member
product_kind      food | drink | cleaning | hygiene | household | pet | other
storage_location  fridge | freezer | pantry | counter
stock_status      in_stock | low | out
```

## Identity & tenancy — `schema/household.ts`

**profiles** — mirrors `auth.users`. `id`, `displayName`, `locale`,
`defaultHouseholdId`. Created by `ensureProfile()` on first authenticated
request (no database trigger — see D3).

**households** — `id`, `name`, `createdBy`, timestamps.

**householdMembers** — PK `(householdId, userId)`, `role`, `joinedAt`.
Index on `userId` for "my households".

**householdInvites** — `code` (unique), optional `email` restriction, `role`,
`expiresAt`, `acceptedBy`, `acceptedAt`.

## Catalog — `schema/products.ts`

**products**
- `householdId` nullable — NULL means global seed catalog, readable by all.
- `kind`, `category` (system taxonomy: dairy, produce, baking, surfactant…)
- `isStaple` — salt, oil, pepper. Treated as present unless marked out.
- `nameNorm` — generated column, lowercased + unaccented. GIN trigram index.
- Shelf life in days: `shelfLifePantry`, `shelfLifeFridge`, `shelfLifeFreezer`,
  `shelfLifeOpened`.
- `brand`, `imageUrl`, `defaultUnit`, `defaultLocation`.

**productAliases** — `householdId` **nullable**, `productId`, `alias`,
`aliasNorm` (generated, GIN trigram), `lang`.
Unique on `(householdId, productId, aliasNorm)` with `NULLS NOT DISTINCT`, so
seeded aliases dedupe too.

This is the learning layer: every confirmed fuzzy match writes a row, so the
system stops asking. `householdId` is scoped the same way `products.householdId`
is — **NULL means a seeded alias everyone matches on**, a value means one
household taught it. Searches match `household_id is null or household_id = ctx`.
Without that split, confirming "spaghettis → Spaghetti" silently changed what
every other household's search returned, and nothing errored to say so.

Aliases are written from the cleaned search term, never the raw ingredient line:
storing "400 g de spaghettis" would never trigram-match a later search for
"spaghettis".

## Pantry — `schema/pantry.ts`

**pantryItems** — what is in the house *now*.
- Unique on `(householdId, productId, location)`. One row per product per place;
  re-buying updates rather than creating batches.
- `status`, optional `quantity`/`unit`, `openedAt`, `expiresAt`, `barcode`, `note`.
- `expiresAt` computed **in the service layer** from the product's shelf-life
  defaults on insert/update. Always user-overridable.
- Partial index on `(householdId, expiresAt) where status <> 'out'`.

## Recipes — `schema/recipes.ts`

**recipes** — `title`, `sourceUrl`, `rawText` (kept for re-parsing),
`instructions`, `servings`, `prepMinutes`, `isFavourite`.

**recipeIngredients** — `rawText` ("2 gousses d'ail"), **nullable** `productId`
(NULL = unmapped), `quantity`, `unit`, `optional`, `position`.
Service layer rejects non-edible products here.

## Collections — `schema/collections.ts`

**collections** — household-defined. Seeded on household creation with
*Cuisine*, *Pâtisserie*, *Entretien*, *Hygiène*. Unique on `(householdId, norm(name))`.
`filter` jsonb reserved for smart collections later.

**collectionProducts** — PK `(collectionId, productId)`, `position`, `addedBy`.

## Shopping & history — `schema/shopping.ts`

**shoppingItems** — `productId` or free-text `label`, `reason`
(`manual` | `ran_out` | `recipe` | `expiring`), source `recipeId`, `addedBy`,
`checkedBy`.

**consumptionLog** — `bought` | `opened` | `finished` | `wasted`, with `userId`.
Powers "you finish milk every ~6 days" and waste stats later.

---

## The readiness engine

The centrepiece. **One query for all recipes**, never one per recipe.

### Per-ingredient verdict

| Condition | Verdict |
|---|---|
| `productId` is NULL (unmapped) | `unknown` |
| product `isStaple` and no explicit `out` row | `have` |
| no pantry row, or `status = 'out'` | `missing` |
| `expiresAt < today` | `expired` |
| `status = 'low'` | `low` |
| otherwise | `have` |

Optional ingredients never count toward `missing`.

### `getHouseholdReadiness(ctx, { maxMinutes? })`

Single `group by` over `recipes ⋈ recipeIngredients ⟕ pantryItems`. Returns per
recipe: `requiredCount`, `missingCount`, `lowCount`, `expiredCount`,
`unknownCount`, and `verdict`:

- `ready` — missingCount = 0
- `almost` — 1–2
- `no` — 3+

Sorted favourites first, then ascending `missingCount`.
One row per recipe, a few hundred bytes total — trivially cacheable in IndexedDB
so the tonight screen renders instantly, offline, on a cold start.

### Companions

- `getMissingForRecipe(ctx, recipeId)` → the shopping shortlist
- `addMissingToShopping(ctx, recipeId)` → writes rows with `reason: 'recipe'`
- `searchProducts(ctx, query, kind?)` → trigram over names + aliases, in-shop check
- `getCollectionStock(ctx, collectionId)` → collection with live status

### DDL Drizzle cannot express

`pg_trgm`, `unaccent`, and an immutable `norm(text)` wrapper — required because
generated columns and expression indexes reject non-immutable functions.

These are **not** a hand-written migration. They live in `src/db/bootstrap.ts` as
Drizzle `sql` statements and are applied through the ORM with `pnpm db:bootstrap`,
which must run before the first migration — `products.name_norm` is
`GENERATED ALWAYS AS (norm(name)) STORED` and cannot be created without it.
`pnpm db:setup` runs both in the right order. See D12.
