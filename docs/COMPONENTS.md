# Shared component registry

**Read before creating any component.** If something here is 80% right, extend it
with a prop. Do not fork, do not create `XCard2`.

Update this file in the same commit that adds a shared component. A component
that isn't listed here does not exist, as far as reuse is concerned.

## Provenance

`shared/ui` is shadcn — added with `pnpm exec shadcn add <name>` and then owned
and edited here, which is how shadcn is meant to work. The registry's components
reference shadcn's token names (`bg-background`, `border-input`, `ring-ring`);
`app.css` aliases those onto our palette, so a freshly added component already
wears this theme and follows dark mode. Never set a value on a shadcn alias —
change the token it points at.

## How to use this file

1. Search the table for the thing you need.
2. Nothing fits? Check whether an existing entry could take one more prop.
3. Still nothing? Build it in `features/<x>/ui/` first. **Promote to `shared/ui/`
   only on the third use** (rule of three).

---

## `shared/ui/` — design system primitives

| Component | Purpose | Key props | Used by |
|---|---|---|---|
| `Button` | The only button. shadcn/Radix + `cva`, all on theme tokens. | `variant`: default \| outline \| secondary \| ghost \| destructive \| link · `size`: sm \| default \| lg \| xl \| 2xl \| icon \| icon-lg · `asChild` · `className` | everywhere |
| `Label` | shadcn/Radix label. | native `label` props · `className` | `Field` |

| `Input` | Bare text input on theme tokens. `h-11` by default. | native `input` props · `className` | `Field` |
| `Field` | Label + input + error, wired by a generated id. | `label` · `error` · native `input` props | sign-in, onboarding |
| `Card` | The pillowed white container. `rounded-card`, `shadow-soft`. | `className` · native `div` props | landing, login, invite |
| `Badge` | Capsule tag. The **shape** status badges will be built on. | `tone`: have \| low \| out \| expired \| unknown \| brand | landing, household |
| `ThemeToggle` | Light/dark switch. Writes `data-theme` and `localStorage`. | `className` | landing, login, household |

> `size="xl"` (h-12 / 48px) is the floor for anything a thumb presses, and
> `size="2xl"` (h-14) is the hero CTA. `lg` and below are dense desktop rows.
>
> **For a link that looks like a button, use `asChild`:**
> `<Button asChild><Link to="/x">…</Link></Button>`. Never spread
> `buttonVariants()` onto a `className` — cva does not run `twMerge`, so the base
> and variant classes collide and CSS source order silently decides the winner.
> That bug shipped once already: the outline button rendered with no border.
>
> Every control shares `squircle squircle-m18` and `h-12`, so a field and its
> submit can never disagree on shape. Cards and menus use `squircle-m3`; only
> `Badge` stays a capsule. Reshape everything from `--radius` on `:root`.

> `Badge` is the generic pill. `StatusBadge` (Phase 2) is the domain component
> that maps a verdict to a tone, an icon and a label — it does not exist yet.

## `shared/ui/` — app-level composites

| Component | Purpose | Key props | Used by |
|---|---|---|---|
| `AppShell` | Page frame: safe-area padding, sticky header slot, banner slot. | `header` · `banner` · `className` | login, onboarding, household |
| `EmptyState` | Icon + title + body + optional action. Receives resolved strings, never keys. | `icon` · `title` · `body` · `action` | onboarding |
| `NotFound` | The router's `defaultNotFoundComponent`. `EmptyState` + link home. | — | `router.tsx` |

> `AppShell` has **no bottom navigation yet** (Phase 2, when there is more than
> one destination) and nothing fills its `banner` slot yet (Phase 4, offline).

---

## Planned (do not build ahead of the phase)

| Component | Phase | Notes |
|---|---|---|
| `StatusBadge` | 2 | Maps verdict → `Badge` tone + icon + `status.*` key. **Single source of truth for status colour.** |
| `ProductRow` | 2 | Name, status badge, expiry hint, swipe actions |
| `QuickAddSheet` | 2 | Bottom sheet, search + recents. The anti-friction component. |
| `CollectionChips` | 2 | Horizontal scroll filter |
| `RecipeCard` | 3 | Title, prep time, readiness badge, missing count |
| `MissingList` | 3 | Missing products + "tout ajouter à la liste" |
| `ScannerSheet` | 5 | Camera barcode capture |

---

## Component checklist

Before marking a shared component done:

- [ ] Accepts `className` merged via `cn()` as the last override
- [ ] Variants via `cva`, not string concatenation
- [ ] No colour outside theme tokens
- [ ] No data fetching inside it
- [ ] Tap targets ≥ `h-11`
- [ ] `aria-label` on any icon-only control
- [ ] No user-facing string literal inside it — label text arrives as a prop or
      through `t()` at the call site
- [ ] Listed in the table above
