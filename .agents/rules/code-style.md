# Rule: code style

Always applies.

## File size

- **200 lines** = soft limit. Look for a split.
- **300 lines** = hard limit. Split before committing.
- **Seed data and other generated/tabular constants are exempt.** A catalog is a
  list, not a function; splitting `db/seeds/*.ts` at an arbitrary row makes it
  harder to scan, not easier.
- One React component per file. Sub-components only if private and tiny.
- A function longer than 50 lines needs a reason.

Splitting means extracting real units (a hook, a service, a subcomponent), not
slicing a file in half at line 150.

## Reuse before creating — mandatory protocol

Before writing any component:

1. Read `docs/COMPONENTS.md`.
2. Search `shared/ui/` for something close.
3. If something is 80% right → **extend it with a prop**, don't fork it.
4. Only if nothing fits, create it — and add it to `docs/COMPONENTS.md`.

Never create `Button2`, `CardNew`, `PantryCardV2`. If the existing one is wrong,
fix the existing one.

## Rule of three

Do not abstract on the second occurrence. Wait for the third.
Duplication is cheaper than the wrong abstraction. A helper used once is noise.

Corollary: do not build "flexible" or "future-proof" APIs. Build the narrow thing
the current phase needs.

## Naming

- Files: `kebab-case.ts`. Components: `pantry-item-card.tsx` exporting `PantryItemCard`.
- Booleans: `isX`, `hasX`, `canX`.
- Server fns: verb-first — `getHouseholdReadiness`, `addMissingToShopping`.
- DB query fns: `findX`, `insertX`, `updateX`, `deleteX`.
- No abbreviations except `id`, `db`, `ctx`, `ui`.

## TypeScript

- `strict: true`. No `any`. No `@ts-ignore`.
- No `!` non-null assertion — narrow properly or throw.
- No `as` to silence an error. `as const` and `satisfies` are fine.
- Infer types from Drizzle (`typeof table.$inferSelect`) and Zod (`z.infer`).
  Do not hand-write a type that already exists.
- Discriminated unions over optional-field soup.

## Errors

- Server functions throw typed app errors, never raw strings.
- Never swallow an error with an empty catch.
- User-facing strings go through `t()` from `shared/i18n` — never a literal in
  JSX. Log messages are plain English literals and are never translated.

## Comments

Explain **why**, never **what**. No comment restating the code.
No commented-out code. No `// TODO` without an issue reference.

## Optimisation

Do not optimise without a measurement. No `useMemo`/`useCallback` unless there is
a demonstrated render problem. Correctness and readability first.

The one exception: anything on the "tonight" screen path must be a **single**
round trip. N+1 queries there are a design bug, not a perf nitpick.

## Tests

This is a one-person project for its own author. Real usage is the primary test.
Write one only when the alternative is worse:

- **Worth a test:** anything that fails *silently* — a wrong answer that looks
  right. Normalisation, readiness verdicts, expiry maths, invite single-use.
- **Not worth a test:** anything you would notice the first time you opened the
  app. Rendering, navigation, layout, copy.
- No coverage targets. No test for a getter. No mocking a function to assert it
  was called.
- Database tests are opt-in via `TEST_DATABASE_URL`; `pnpm test` needs no infra.
- Fix a bug twice and *then* write the test.
