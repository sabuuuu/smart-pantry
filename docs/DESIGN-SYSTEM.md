# Design system

Rules version: `.agents/rules/design-system.md`. This is the token reference.

Tailwind v4 is CSS-first. **There is no `tailwind.config.js`.** Tokens are
declared in `@theme` in `src/styles/app.css`.

## Token definitions

```css
@import "tailwindcss";

@theme {
  --color-surface:          oklch(99% 0.005 250);
  --color-surface-raised:   oklch(100% 0 0);
  --color-surface-sunken:   oklch(96% 0.008 250);

  --color-content:          oklch(20% 0.02 250);
  --color-content-muted:    oklch(50% 0.02 250);
  --color-content-subtle:   oklch(68% 0.015 250);

  --color-line:             oklch(90% 0.01 250);

  --color-brand:            oklch(58% 0.14 155);
  --color-brand-muted:      oklch(94% 0.04 155);
  --color-brand-content:    oklch(100% 0 0);

  /* domain status — used on every screen */
  --color-status-have:      oklch(62% 0.15 150);
  --color-status-low:       oklch(75% 0.15 85);
  --color-status-out:       oklch(60% 0.02 250);
  --color-status-expired:   oklch(58% 0.19 25);

  --color-danger:           oklch(58% 0.19 25);
  --color-warning:          oklch(75% 0.15 85);
  --color-success:          oklch(62% 0.15 150);

  --radius-sm: 0.375rem;
  --radius-md: 0.625rem;
  --radius-lg: 1rem;
}

@layer base {
  @media (prefers-color-scheme: dark) {
    :root {
      --color-surface:        oklch(18% 0.012 250);
      --color-surface-raised: oklch(22% 0.014 250);
      --color-surface-sunken: oklch(14% 0.01 250);
      --color-content:        oklch(96% 0.005 250);
      --color-content-muted:  oklch(72% 0.015 250);
      --color-content-subtle: oklch(55% 0.015 250);
      --color-line:           oklch(30% 0.015 250);
      --color-brand-muted:    oklch(28% 0.06 155);
    }
  }
}
```

Values above are a starting point — tune them, but **only here**.

## Usage

| Need | Class |
|---|---|
| Page background | `bg-surface` |
| Card / sheet | `bg-surface-raised` |
| Input well, empty state | `bg-surface-sunken` |
| Body text | `text-content` |
| Secondary text | `text-content-muted` |
| Placeholder, timestamps | `text-content-subtle` |
| Any border | `border-line` |
| Primary action | `bg-brand text-brand-content` |
| Selected chip | `bg-brand-muted text-brand` |

## Status colour mapping

| Verdict | Token | Icon | Message key |
|---|---|---|---|
| have | `status-have` | check | `status.have` — "In stock" |
| low | `status-low` | alert-triangle | `status.low` — "Running low" |
| out | `status-out` | x | `status.out` — "Out of stock" |
| expired | `status-expired` | clock-alert | `status.expired` — "Expired" |
| unknown | `content-subtle` | help-circle | `status.unknown` — "Needs mapping" |

Labels come from `t()`, never from a literal in the component — the English text
above is the current value of the key, not the contract.

**Never colour alone.** Always pair with the icon or the label — for
accessibility and because the four greens/greys are hard to tell apart on a phone
in a shop.

## Adding a token

1. Is it genuinely new, or an existing token at a different opacity? Prefer `/80`.
2. Name it by **meaning**, never appearance. `status-expired`, not `red-dark`.
3. Add both light and dark values.
4. Document it in the table above in the same commit.

## Mobile

Base styles are mobile. `sm:`/`md:` only add. Tap targets `h-11` minimum.
Primary actions sit in thumb reach at the bottom. Never hover-only affordances.
