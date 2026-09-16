# Phase 0 — Setup

Run these in order. Tick the boxes in `docs/PHASES.md` as you go.

---

## 1. Scaffold

```bash
npx @tanstack/cli create pantry
cd pantry
```

Interactive prompts — choose:

| Prompt | Choose |
|---|---|
| Framework | React |
| Router / Start | **Start** (SSR) |
| Package manager | pnpm |
| Toolchain | **Biome** |
| Add-ons | **TanStack Query** only |

**Do not take the Drizzle add-on.** It scaffolds for SQLite; we're on Postgres and
wire it manually below. Tailwind v4 is always included, so there's no flag for it.

To see what else is on offer: `npx @tanstack/cli create --list-add-ons`

```bash
git init && git add -A && git commit -m "chore: scaffold"
```

## 2. TypeScript strict

`tsconfig.json`:

```jsonc
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "verbatimModuleSyntax": true,
    "paths": { "~/*": ["./src/*"] }
  }
}
```

`noUncheckedIndexedAccess` is the one people skip. Keep it — it catches the
`array[0]` bugs that otherwise surface at runtime on a phone in a shop.

## 3. Folder skeleton

> **Windows:** these are bash commands. Either run them in **Git Bash** (ships
> with Git for Windows — every command in this file works there unmodified), or
> use the PowerShell block below. PowerShell has no brace expansion, so
> `mkdir -p src/{a,b}` fails with "Missing argument in parameter list".

**bash / Git Bash / macOS / Linux**

```bash
mkdir -p src/{db/{schema,migrations},shared/{ui,lib,hooks},features,styles,routes}
for f in auth household products pantry collections recipes shopping; do
  mkdir -p src/features/$f/{ui,queries,server,db,services}
done
```

**PowerShell**

```powershell
$dirs = @(
  "src/db/schema", "src/db/migrations",
  "src/shared/ui", "src/shared/lib", "src/shared/hooks",
  "src/styles", "src/routes"
)

foreach ($f in "auth","household","products","pantry","collections","recipes","shopping") {
  foreach ($sub in "ui","queries","server","db","services") {
    $dirs += "src/features/$f/$sub"
  }
}

$dirs | ForEach-Object { New-Item -ItemType Directory -Force -Path $_ | Out-Null }
```

Resulting shape:

```
src/
  routes/                    TanStack Start file routes — thin
  features/
    <feature>/
      ui/                    components for this feature only
      queries/               TanStack Query hooks
      server/                createServerFn
      db/                    Drizzle query functions
      services/              business logic, unit tested
      schema.ts              Zod
      types.ts
      index.ts               the feature's public surface
  shared/
    ui/                      design-system components (2+ features)
    lib/                     pure utilities
    hooks/
    i18n/                    message catalogs + t()
  db/
    schema/                  Drizzle tables, one file per domain group
    migrations/              GENERATED — never edit
    client.ts
  styles/
    app.css                  @theme tokens live here
  env.ts
```

No top-level `components/`, `hooks/`, or `utils/`. See `.agents/rules/architecture.md`.

## 4. Supabase

Create a project at supabase.com, then from **Project Settings → Database** copy
both connection strings.

`.env`:

```bash
# Transaction pooler (port 6543) — app runtime
DATABASE_URL="postgresql://postgres.xxx:PASS@aws-0-eu-west-3.pooler.supabase.com:6543/postgres"
# Direct / session (port 5432) — migrations only
DIRECT_URL="postgresql://postgres.xxx:PASS@aws-0-eu-west-3.pooler.supabase.com:5432/postgres"

SUPABASE_URL="https://xxx.supabase.co"
SUPABASE_ANON_KEY="..."
```

**Two URLs on purpose.** The transaction pooler doesn't support prepared
statements or DDL, so migrations must use the direct connection. Getting this
wrong produces confusing "prepared statement already exists" errors later.

```bash
echo ".env" >> .gitignore        # bash
```
```powershell
Add-Content .gitignore ".env"   # PowerShell
```

## 5. Env validation

```bash
pnpm add zod
```

`src/env.ts`:

```ts
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
});

export const env = schema.parse(process.env);
```

Fail at boot, not at 2am in a server function.

## 6. Drizzle

```bash
pnpm add drizzle-orm postgres
pnpm add -D drizzle-kit
```

`drizzle.config.ts`:

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DIRECT_URL! },
  casing: "snake_case",
  verbose: true,
  strict: true,
});
```

`casing: "snake_case"` lets you write `householdId` in TypeScript and get
`household_id` in Postgres automatically. Set it now — changing it later
regenerates every migration.

`src/db/client.ts`:

```ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "~/env";
import * as schema from "./schema";

const client = postgres(env.DATABASE_URL, { prepare: false });

export const db = drizzle(client, { schema, casing: "snake_case" });
export type Db = typeof db;
```

`prepare: false` is required for the transaction pooler.

`src/db/schema/index.ts` is the barrel every schema file is re-exported from —
it is what `drizzle.config.ts` points at. Populate it in step 7.

## 7. Schema first, then bootstrap, then migrate

**No SQL is ever written or edited by hand** (D12). The order matters, and it is
not the obvious one.

### 7a. Write the schema

Define every table from `docs/DATA-MODEL.md` in `src/db/schema/`, one file per
domain group — `enums.ts`, `household.ts`, `products.ts`, `pantry.ts`,
`recipes.ts`, `collections.ts`, `shopping.ts` — then re-export all of them from
`index.ts`. All of it, now, not phase by phase (D13). A declarative table costs
nothing until a feature queries it, and generating per phase produces a chain of
migrations that each rewrite the previous one's indexes.

Export the inferred row types from each file (`typeof products.$inferSelect`) so
nothing downstream hand-writes a type the schema already knows.

### 7b. Bootstrap what Drizzle cannot express

Generated columns and trigram indexes need an immutable `norm()`, and `unaccent`
is only `STABLE` by default. Drizzle's schema language has no word for an
extension or a function, so these live in `src/db/bootstrap.ts` as `sql`
statements and run **through the ORM** — not as a hand-written migration:

```ts
export const bootstrapStatements = [
  sql`create extension if not exists pg_trgm`,
  sql`create extension if not exists unaccent`,
  sql`create or replace function immutable_unaccent(text) ...`,
  sql`create or replace function norm(text) ...`,
] as const;
```

The two-argument `unaccent` call with an explicit dictionary is what makes the
wrapper safe to mark `IMMUTABLE`. Every statement is idempotent, so re-running is
a no-op — which is what makes this safe to put in front of every deploy.

Two things in there are load-bearing, and both fail silently rather than loudly:

- **Schema-qualify the functions, and `norm()`'s call to `immutable_unaccent`.**
  Postgres inlines a plain SQL function into an index expression and resolves the
  inlined body against the search_path at `CREATE INDEX` time. Unqualified, the
  `collections` unique index dies with *"function immutable_unaccent(text) does
  not exist"* — but only after the generated columns have already succeeded,
  because those do not inline.
- **Use POSIX `[[:space:]]`, never `\s`.** These are JS template literals. `\s` is not
  a recognised escape, so JS drops the backslash and Postgres receives a bare
  `s` — collapsing every run of the letter "s" into a space. `norm('Épaisse')`
  quietly returns `epai e`, the index builds fine, and you find out when search
  misses. A unit test asserts on the SQL string as Postgres receives it.

### 7c. Generate and apply

```bash
pnpm db:generate     # drizzle-kit reads src/db/schema/ -> src/db/migrations/
pnpm db:setup        # db:bootstrap, then db:migrate — in that order
```

**The order is not optional.** `products.name_norm` is
`GENERATED ALWAYS AS (norm(name)) STORED`; the migration that creates it fails
if `norm()` does not exist yet. `db:setup` exists so nobody has to remember that.

Read the generated SQL before applying it. Never edit it — if it is wrong, the
schema is wrong. Fix `src/db/schema/` and regenerate.

## 8. Tailwind tokens

Replace `src/styles/app.css` with the `@theme` block from `docs/DESIGN-SYSTEM.md`.
Tailwind v4 is CSS-first — **there is no `tailwind.config.js`**, and any tutorial
showing one is v3.

Verify: set a route to `bg-surface text-content` and confirm it renders, and that
system dark mode flips it.

## 9. shadcn/ui

Install utilities needed by shadcn components:

```bash
pnpm add clsx tailwind-merge
```

`src/shared/lib/utils.ts`:

```ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Create `components.json` directly (avoids interactive prompt defaults looking for Next.js `app/globals.css`):

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/app.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "~/shared/ui",
    "utils": "~/shared/lib/utils",
    "ui": "~/shared/ui",
    "lib": "~/shared/lib",
    "hooks": "~/shared/hooks"
  },
  "iconLibrary": "lucide"
}
```

Add your first component:

```bash
pnpm dlx shadcn@latest add button
```

Then open `src/shared/ui/button.tsx` and **replace every default-palette class**
(`bg-primary`, `text-slate-…`) with your tokens from `docs/DESIGN-SYSTEM.md` (`bg-brand`, `border-line`, etc.). shadcn generates against its own variables; ours are the source of truth. Do this on the first component so the pattern is set.

## 10. i18n

UI copy is English, but no string is written inline in a component (D11). Set the
catalog up now, while there is one route to convert, not after there are thirty.

```
src/shared/i18n/
  messages/
    en/              one file per functionality, not one big catalog
      app.ts  common.ts  status.ts  recipe.ts  error.ts
      index.ts       composes them; exports the Messages type
    fr/              same filenames, same shape
      app.ts  common.ts  status.ts  recipe.ts  error.ts
      index.ts
  types.ts           Locale, plural(), the MessageKey<T> path type
  translate.ts       lookup + {placeholder} interpolation + Intl.PluralRules
  catalog.ts         locale -> catalog
  locale-context.tsx LocaleProvider + useTranslation()
  index.ts
```

Each English namespace exports its own type, and the French file is annotated
with it:

```ts
// messages/en/common.ts
export const common = { add: "Add", cancel: "Cancel" } satisfies MessageTree;
export type Common = typeof common;

// messages/fr/common.ts
export const common: Common = { add: "Ajouter", cancel: "Annuler" };
```

So a key added to English and forgotten in French fails `pnpm typecheck` in the
file that is missing it — not with one opaque error at the registry. A test also
walks both trees and asserts identical key sets.

Keys are derived from the English catalog, so `t("status.expiredd")` is a
compile error rather than a label that silently renders the key. Counts go
through `plural()`, which defers to `Intl.PluralRules` — English and French
disagree about zero, and hand-rolled `count === 1` gets that wrong.

A new feature adds `<namespace>.ts` under **every** locale and one line in each
`index.ts`.

Mount the provider once, in `getRouter()`'s `Wrap`, alongside the Query client:

```tsx
Wrap: ({ children }) => (
  <QueryClientProvider client={queryClient}>
    <LocaleProvider>{children}</LocaleProvider>
  </QueryClientProvider>
),
```

French is already written; English is what renders. Switching locale is a
`LocaleProvider` prop — no component changes. A third locale is a new folder
mirroring `en/`, plus one line in `catalog.ts`.

## 11. Biome

```bash
pnpm dlx @biomejs/biome init
```

`biome.json` — add Tailwind v4 directive parsing and import-boundary guards, ignoring generated files:

```jsonc
{
  "$schema": "https://biomejs.dev/schemas/2.4.5/schema.json",
  "files": {
    "includes": [
      "src/**",
      "vite.config.ts",
      "!src/routeTree.gen.ts",
      "!src/db/migrations/**"
    ]
  },
  "css": {
    "parser": {
      "tailwindDirectives": true
    }
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "style": { "noNonNullAssertion": "error" },
      "suspicious": { "noExplicitAny": "error" },
      "correctness": { "noUnusedImports": "error" }
    }
  }
}
```

### Line endings on Windows

Biome formats to LF. Git for Windows ships with `core.autocrlf=true`, which
checks files out as CRLF — so `pnpm lint` fails locally on every file while CI
(Linux checkout, LF) stays green. Pin it in the repo instead of per-machine:

```
# .gitattributes
* text=auto eol=lf
```

```bash
git config core.autocrlf false
git add --renormalize .
```

## 12. Tests

```bash
pnpm add -D vitest @vitest/coverage-v8 @playwright/test
pnpm exec playwright install chromium
```

Vitest and Playwright both glob `*.spec.ts`, so **scope Vitest to `src/`** or it
will try to execute the Playwright specs and fail:

```ts
// vitest.config.ts
test: {
  environment: "node",
  include: ["src/**/*.test.{ts,tsx}"],
  fileParallelism: false,   // one shared database when TEST_DATABASE_URL is set
}
```

Give Playwright a `webServer` block so `pnpm test:e2e` boots the app itself, and
point its one project at a mobile device profile — that is the real target. One
smoke test is enough: it proves the app builds, boots and paints.

Keep the suite small on purpose — see D15. `pnpm test` must stay a one-second
command with no infrastructure, or it stops getting run.

## 13. Scripts

`package.json`:

```jsonc
{
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "typecheck": "tsc --noEmit",
    "lint": "biome check .",
    "format": "biome check --write .",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "db:bootstrap": "node --env-file-if-exists=.env scripts/db-bootstrap.ts",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:setup": "pnpm db:bootstrap && pnpm db:migrate",
    "db:studio": "drizzle-kit studio",
    "db:push": "drizzle-kit push"
  }
}
```

`db:bootstrap` runs on Node's native TypeScript stripping — no `tsx`, no extra
dependency. `db:setup` is the one to reach for on a fresh database.

`db:push` is for local experimentation only. Never against a database with real
data — it drops columns without asking.

## 14. CI

`.github/workflows/ci.yml`:

```yaml
name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test
```

## 15. Commit the docs

```bash
cp -r /path/to/pantry-docs/AGENTS.md .
cp -r /path/to/pantry-docs/.agents .
cp -r /path/to/pantry-docs/docs .
git add -A && git commit -m "chore: phase 0 — configuration"
```

---

## Exit criteria

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm db:setup
```

Green in CI, the schema applied to a real database, and an empty page rendering
with `bg-surface` in both light and dark.

Then set `Current phase: 1` in `docs/PHASES.md` and start on auth.
