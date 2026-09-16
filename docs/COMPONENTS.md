# Shared component registry

**Read before creating any component.** If something here is 80% right, extend it
with a prop. Do not fork, do not create `XCard2`.

Update this file in the same commit that adds a shared component. A component
that isn't listed here does not exist, as far as reuse is concerned.

## How to use this file

1. Search the table for the thing you need.
2. Nothing fits? Check whether an existing entry could take one more prop.
3. Still nothing? Build it in `features/<x>/ui/` first. **Promote to `shared/ui/`
   only on the third use** (rule of three).

---

## `shared/ui/` — design system primitives

| Component | Purpose | Key props | Used by |
|---|---|---|---|
| `Button` | The only button. Base UI primitive + `cva` variants, all on theme tokens. | `variant`: default \| outline \| secondary \| ghost \| destructive \| link · `size`: default \| xs \| sm \| lg \| xl \| icon\* · `className` | `routes/index` |

| `Input` | Bare text input on theme tokens. `h-11` by default. | native `input` props · `className` | `Field` |
| `Field` | Label + input + error, wired by a generated id. | `label` · `error` · native `input` props | sign-in, onboarding |

> `size="xl"` (h-11 / 44px) is the **only** `Button` size that meets the
> tap-target floor in `design-system.md` — use it for anything a thumb presses.
> `lg` and below are for dense desktop rows.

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
| `StatusBadge` | 2 | Maps verdict → token + icon + `status.*` message key. **Single source of truth for status colour.** |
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
