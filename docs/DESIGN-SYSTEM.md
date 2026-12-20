# Design system

Rules version: `.agents/rules/design-system.md`. This is the token reference.

Tailwind v4 is CSS-first. **There is no `tailwind.config.js`.** Tokens are
declared in `@theme` in `src/styles/app.css`.

## Token definitions

Source of truth: the `@theme` block in `src/styles/app.css`. This table mirrors
it; see D17 in `docs/DECISIONS.md` for how the palette maps from art direction
to Tailwind v4 tokens.

The palette is two colours plus derivations:

| Hex | oklch | Role |
|---|---|---|
| `#4B3935` | `oklch(36.3% 0.027 32.7)` | roast espresso — brand, body text |
| `#F0E7D5` | `oklch(93.0% 0.026 84.6)` | warm oat linen — canvas |

### Surfaces and content

| Token | Light | Dark |
|---|---|---|
| `surface` | `#F0E7D5` oat canvas | `#322522` deep roast |
| `surface-raised` | `#FBF7F0` warm off-white card | `#4B3935` lifted card |
| `surface-sunken` | `#F7F2EA` input well | `oklch(32% .024 33)` |
| `navbar-bg` | `#322522` roast espresso | `oklch(34% .025 33)` lifted roast |
| `navbar-fg` | `#F0E7D5` oat linen | `#F0E7D5` oat linen |
| `navbar-muted` | `oklch(78% .025 75)` | `oklch(78% .025 75)` |
| `navbar-border` | `oklch(38% .025 35)` | `oklch(45% .026 35)` |
| `content-strong` | `#322522` headings, verdicts | oat white |
| `content` | `#4B3935` body | `#F0E7D5` |
| `content-muted` | `#786460` sublabels | `oklch(80% .028 80)` |
| `content-subtle` | `#A69591` placeholders | `oklch(72% .026 75)` |
| `line` | `oklch(87.5% .018 65)` | `oklch(45% .026 35)` |
| `brand` / `brand-content` | roast / oat | oat / deep roast |

In dark the brand **inverts**: when the page is espresso, the oat carries the
action.

### Status

Each state has a foreground and a soft badge background. Warm-tuned — no neon.

| Verdict | Fg (light) | Soft bg (light) | Icon | Message key |
|---|---|---|---|---|
| have | `#2D5A3F` | `#E3EFE7` | check | `status.have` |
| low | `#B46B1C` | `#FBEFD9` | alert-triangle | `status.low` |
| out | `#A8382A` | `#F8E4E1` | x | `status.out` |
| expired | `#A8382A` | `#F8E4E1` | clock-alert | `status.expired` |
| unknown | `#5F6062` | `#E8E8E9` | help-circle | `status.unknown` |

`out` and `expired` currently share a value; they are separate tokens so they can
diverge without touching a component. **Never colour alone** — always pair with
the icon or the label.

In dark the pairs flip: foregrounds lift to ~78–82% lightness, soft backgrounds
drop to ~38–40%.

`danger` = `status-out`, `warning` = `status-low`, `success` = `status-have`.

### Geometry, depth, texture and type

```
--radius      0.625rem   squircle base, on :root
--radius-pill 9999px     capsule tags only (Badge)

--shadow-soft   0 4px 20px -2px  rgb(75 57 53 / .06)
--shadow-card   0 8px 30px -4px  rgb(75 57 53 / .08)
--shadow-float  0 16px 40px -8px rgb(75 57 53 / .16)

--wallpaper-pattern  CookingPot SVG motif on 52px grid (papier peint)

--font-sans     "Google Sans", ui-sans-serif, system-ui, sans-serif
--font-display  "Ubuntu", "Google Sans", ui-sans-serif, sans-serif
--text-display  1.75rem / 1.2 / -0.02em
```

Google Sans is the body face (its 17–18 optical size range is cut for text);
Ubuntu is the display face, applied to `h1`–`h3` in a base layer. Both load from
Google Fonts via `<link>` with `preconnect` in `__root.tsx` — an `@import` would
queue the font behind the stylesheet parse, which is the wrong trade on bad
signal.

### Corners: squircle, not pill

`src/styles/tailwind-squircle-plugin.css` supplies `.squircle` plus multiplier
classes. `corner-shape: squircle` is Chromium 139+; everywhere else falls back to
`border-radius: var(--radius)`, which is the squarer modern corner we want
anyway. A superellipse needs a bigger radius to read as the same roundness, so
supporting browsers multiply it.

| Surface | Classes | Resolved |
|---|---|---|
| Button, Input | `squircle squircle-m18` | 18px squircle |
| Card, panels, menus | `squircle squircle-m3` | 30px squircle |
| Badge | `rounded-pill` | capsule — tags stay round |

`--squircle-multiplier` is registered with `@property { inherits: false }`.
Without that it cascades, and a control nested in a card silently inherits the
card's corner instead of its own — which is exactly what happened first try.

**Controls share a corner and a height.** `Button` and `Input` are both `h-12`
with `squircle-m18` and a 1px `border-primary/20` hairline that only commits to
full `border-primary` on focus. A field and its submit disagreeing on shape reads
as two designs. Controls are `h-12` with `squircle-m18` rather than rounded pills.

### shadcn aliases

`shared/ui` comes from the shadcn registry, whose components reference
`bg-background`, `border-input`, `ring-ring` and so on. `app.css` maps that whole
vocabulary onto the tokens above with `var()`, so stock components inherit this
theme and follow dark mode without edits. The shadcn names are a compatibility
layer — **never give one a value**, change what it points at.

### Cursors

Tailwind v4 dropped preflight's pointer cursor on buttons. A base-layer rule
restores it for buttons, `[role="button"]`, links, labels, `summary`, `select`
and the checkable inputs, with `not-allowed` for anything disabled — rather than
sprinkling `cursor-pointer` across call sites.

`tap-spring` is a utility, not a token: `scale(0.96)` on `:active` for
touch-down feedback.

### Theme switching

Light is the default. `useTheme` writes `data-theme` on `<html>` and persists to
`localStorage`; an inline script in `__root.tsx` re-applies it before first paint
so a dark-mode user never sees an oat flash. Storage access is wrapped — it
throws in a private window with site data blocked.

## Adding a token

1. Is it genuinely new, or an existing token at a different opacity? Prefer `/80`.
2. Name it by **meaning**, never appearance. `status-expired`, not `red-dark`.
3. Add both light and dark values.
4. Document it in the table above in the same commit.

## Mobile

Base styles are mobile. `sm:`/`md:` only add. Tap targets **48px minimum**
(`size="xl"`), hero actions `h-14` (`size="2xl"`). Primary actions sit in thumb
reach at the bottom. Never hover-only affordances.
