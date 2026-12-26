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

| `Input` | Bare text input on theme tokens. `h-12` by default (48px tap floor). | native `input` props · `className` | `Field` |
| `Field` | Label + input + error, wired by a generated id. `trailing` sits inside the input's right edge (the input pads for it); `describedBy` links extra help to the input. | `label` · `error` · `trailing` · `describedBy` · native `input` props | sign-in, onboarding, `PasswordField` |
| `Card` | The pillowed white container. `rounded-card`, `shadow-soft`. | `className` · native `div` props | landing, login, invite |
| `Badge` | Capsule tag. The **shape** status badges will be built on. | `tone`: have \| low \| out \| expired \| unknown \| brand | landing, household |
| `StatusSegmented` | Three-way stock switch. Always visible, labelled, one tap. | `value`: in_stock \| low \| out · `onChange` · `disabled` · `className` | pantry rows |
| `StatusBadge` | Domain status pill. Single source of truth for status colour and icon. | `status`: have \| in_stock \| low \| out \| expired \| unknown · `showIcon` · `iconOnly` · `label` · `className` | pantry, tonight, shopping |
| `ThemeToggle` | Light/dark switch. Writes `data-theme` and `localStorage`. | `className` | landing, login, household |
| `LocaleToggle` | English/French switch. Shows the current language's flag, labelled with the other language. Writes the locale cookie and invalidates the router (D21); `onChange` lets a signed-in page also save it to the profile (D23). | `className` · `onChange` | landing, login, household |
| `LocaleFlag` | Inline-SVG flag for a locale — Union Jack for `en`, tricolour for `fr`. Fixed 3:2 box, decorative. Colours are the `flag-*` tokens in `styles/flag-tokens.css`. | `locale` · `className` | `LocaleToggle` |
| `Dialog` | Modal dialog on Radix Dialog. Squircle corners, theme tokens. | `open` · `onOpenChange` · `children` | `ResponsiveModal` |
| `Drawer` | Bottom sheet on Vaul. Theme tokens, drag handle, safe-area inset. | `open` · `onOpenChange` · `children` | `ResponsiveModal` |

> `Button` takes `loading` — it swaps the leading icon for a spinner, sets
> `aria-busy` and disables the button, without resizing it so the target does not
> move under the thumb. Prefer it over `disabled={mutation.isPending}`.
>
> Toasts go through `useNotify()`, which takes message keys rather than strings,
> so a toast can never ship untranslated text. `notify.error(err)` maps a thrown
> server error to its key via `toMessageKey`.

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

## `shared/ui/` — app-level composites

| Component | Purpose | Key props | Used by |
|---|---|---|---|
| `AppShell` | Page frame: safe-area padding, sticky header slot, banner slot. | `header` · `banner` · `className` | login, onboarding, household |
| `EmptyState` | Icon + title + body + optional action. Receives resolved strings, never keys. | `icon` · `title` · `body` · `action` | onboarding |
| `OfflineBanner` | "You're offline" strip. Reads `useOnlineStatus()` itself and renders nothing when online. | `className` | `AppShell` |
| `NotFound` | The router's `defaultNotFoundComponent`. `EmptyState` + link home. | — | `router.tsx` |
| `ResponsiveModal` | Adaptive modal: `Dialog` on desktop (`>= 768px`), `Drawer` on mobile (`< 768px`). | `open` · `onOpenChange` · `title` · `description` · `children` · `hideHeader` · `showCloseButton` · `className` | modals, collections |
| `Toaster` | react-hot-toast, themed via `className` so colours stay tokens. Bottom-right, clear of the safe-area inset. Mounted once in `router.tsx`'s `Wrap`. | — | `router.tsx` |
| `MenuToggleIcon` | Animated hamburger ↔ close mark for the mobile nav trigger. | `open` · `duration` · `className` | `Navbar` |
| `Navbar` | Sticky responsive navbar with scroll elevation, mobile animated drawer, and theme toggle. | `brand` · `links` · `children` · `showAuthButtons` · `className` · `maxWidth` | landing, app-shell |

> `AppShell` leaves bottom navigation to the signed-in household layout:
> `HouseholdBottomNav` (fixed mobile thumb-zone bar), `HouseholdDesktopTabs`
> (desktop segmented strip), and `HouseholdMobileActions` (mobile `shop` /
> `invite` triggers) live in `features/household/ui/household-nav.tsx`.
> `AppShell`'s `banner` slot carries `OfflineBanner` since Phase 4.

---

## Planned (do not build ahead of the phase)

| Component | Phase | Notes |
|---|---|---|
| `QuickAddSheet` | 2 (Done) | Bottom sheet, search + recents. Lives in `features/pantry/ui/quick-add-sheet.tsx`. |
| `RecipeCard` | 3 (Done) | Title, prep time, readiness badge, missing count. Lives in `features/recipes/ui/recipe-card.tsx`. |
| `MissingList` | 3 (Done) | Missing products + "tout ajouter à la liste". Lives in `features/recipes/ui/missing-list.tsx`. |
| `ScannerSheet` | 5 (Done) | Camera barcode capture with native BarcodeDetector + @zxing/browser fallback, OpenFoodFacts resolution. Lives in `features/pantry/ui/scanner-sheet.tsx`. |
| `ExpiryBadge` | 6 (Done) | Urgency pill badge (`expired`, `today`, `urgent`, `upcoming`). Lives in `features/pantry/ui/expiry-badge.tsx`. |
| `ConsumeSoonView` | 6 (Done) | "À consommer" screen grouping expired and urgent items with quick stock & waste actions + `WasteStatsPanel`. Lives in `features/pantry/ui/consume-soon-view.tsx`. |
| `WasteStatsPanel` | Backlog (Done) | Rolling 7/30/90-day waste rate, counts, top wasted products/categories, and recent wasted items. Lives in `features/pantry/ui/waste-stats-panel.tsx`. |
| `PantryIdeasModal` | Backlog (Done) | Generative "what can I cook with what I have?" modal backed by Anthropic Messages API (D27) with expiring-first prioritization and one-tap save to recipes. Lives in `features/recipes/ui/pantry-ideas-modal.tsx`. |
| `AssignRecipeCollectionDialog` | Backlog (Done) | Assigns a recipe to manual household folders (`collectionRecipes`). Lives in `features/collections/ui/assign-recipe-collection-dialog.tsx`. |
| `SmartFilterFields` | Backlog (Done) | Rule builder for smart collections (product type, location, stock status, expiring days, staples only). Lives in `features/collections/ui/smart-filter-fields.tsx`. |
| `ShareProductDialog` | Backlog (Done) | Shares a household custom product with other households the user belongs to (`product_shares`). Lives in `features/products/ui/share-product-dialog.tsx`. |
| `ItemDetailsModal` | Backlog (Done) | Edits a pantry item's storage location, expiry date (with `+3d`/`+7d`/`+30d` chips), and optional unit-aware quantity & unit. Lives in `features/pantry/ui/item-details-modal.tsx`. |
| `PantryFilterBar` | Backlog (Done) | Instant client-side search, location/status filter, and sort bar for `PantryList`. Lives in `features/pantry/ui/pantry-filter-bar.tsx`. |
| `CookedRecipePanel` | Backlog (Done) | Inline post-cooking checklist inside `RecipeDetailModal` to keep, deduct, mark low, or mark out matched pantry ingredients in one batch. Lives in `features/recipes/ui/cooked-recipe-panel.tsx`. |
| `MealPlanView` | Backlog (Done) | 7-day dinner planner inside `TonightView` with one-tap "add week's missing items" sync to the shopping list (`meal_plans`). Lives in `features/recipes/ui/meal-plan-view.tsx`. |
| `ShoppingItemRow` | Backlog (Done) | Checkable shopping row extracted from `ShoppingListView` to support flat, location-grouped, and category-grouped modes. Lives in `features/shopping/ui/shopping-item-row.tsx`. |
| `PhotoScanSheet` | AI Batch 1 (Done) | Camera/gallery receipt & fridge photo scanner plus natural-language/voice grocery parser with review checklist (`ScannedItemsList`). Lives in `features/pantry/ui/photo-scan-sheet.tsx`. |
| `DigestModal` | 6 (Done) | Daily briefing modal previewing ready recipes, almost-ready recipes with missing ingredients, and items expiring soon. Lives in `features/digest/ui/digest-modal.tsx`. |
| `NotificationPreferencesModal` | 6 (Done) | Dialog for configuring household morning digest timing, timezone, expiry alert toggles, and quiet hours. Lives in `features/household/ui/notification-preferences-modal.tsx`. |
| `TelegramLinkCard` | 6 (Done) | Links the signed-in member's Telegram chat for the digest: Connect fetches a one-time deep link, a second tap opens it (iOS blocks tabs opened after an await). Shows Connected / Disconnect once linked. Lives in `features/telegram/ui/telegram-link-card.tsx`, rendered inside `NotificationPreferencesModal`. |
| `PasswordField` | Auth | Password input with a show/hide eye (`Field`'s `trailing`) and, with `showRules`, a live checklist of `PASSWORD_RULES` — neutral until typed, then red ✕ / green ✓ with a hidden word for screen readers. The same rules back `signUpSchema`. Lives in `features/auth/ui/password-field.tsx`. |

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
