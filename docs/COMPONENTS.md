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
| _(empty — Phase 1 populates this)_ | | | |

## `shared/ui/` — app-level composites

| Component | Purpose | Key props | Used by |
|---|---|---|---|
| _(empty)_ | | | |

---

## Planned (do not build ahead of the phase)

| Component | Phase | Notes |
|---|---|---|
| `AppShell` | 1 | Bottom nav, safe-area padding, offline banner |
| `EmptyState` | 1 | Icon + title + optional action |
| `StatusBadge` | 2 | Maps verdict → token + icon + FR label. **Single source of truth for status colour.** |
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
- [ ] Listed in the table above
