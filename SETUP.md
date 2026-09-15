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

`src/db/schema/index.ts` — empty barrel for now:

```ts
export {};
```

## 7. The one custom migration

Generated columns and trigram indexes need an immutable `norm()`, and `unaccent`
is only `STABLE` by default.

```bash
pnpm drizzle-kit generate --custom --name init_extensions
```

Paste into the generated file:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE OR REPLACE FUNCTION immutable_unaccent(text)
RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
SET search_path = extensions, public
AS $$ SELECT unaccent('unaccent', $1) $$;

CREATE OR REPLACE FUNCTION norm(text)
RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
AS $$
  SELECT btrim(regexp_replace(lower(immutable_unaccent($1)), '\s+', ' ', 'g'))
$$;
```

The two-argument `unaccent` call with an explicit dictionary is what makes it
safe to mark `IMMUTABLE`. Write this once, never touch it again.

```bash
pnpm drizzle-kit migrate
```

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

## 10. Biome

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

## 11. Tests

```bash
pnpm add -D vitest @vitest/coverage-v8 @playwright/test
pnpm exec playwright install chromium
```

One trivial test each, just to prove the harness runs.

## 12. Scripts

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
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio",
    "db:push": "drizzle-kit push"
  }
}
```

`db:push` is for local experimentation only. Never against a database with real
data — it drops columns without asking.

## 13. CI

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

## 14. Commit the docs

```bash
cp -r /path/to/pantry-docs/AGENTS.md .
cp -r /path/to/pantry-docs/.agents .
cp -r /path/to/pantry-docs/docs .
git add -A && git commit -m "chore: phase 0 — configuration"
```

---

## Exit criteria

```bash
pnpm typecheck && pnpm lint && pnpm test
```

Green in CI, and an empty page renders with `bg-surface` in both light and dark.

Then set `Current phase: 1` in `docs/PHASES.md` and start on auth.
