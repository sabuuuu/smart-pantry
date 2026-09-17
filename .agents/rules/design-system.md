# Rule: design system

Always applies to any UI work. Full token table in `docs/DESIGN-SYSTEM.md`.

## Colour — hard rules

- **Never write a hex value** in a component. Not `#fff`, not `#1a1a1a`.
- **Never use Tailwind's default palette classes** — no `bg-blue-500`,
  `text-gray-700`, `border-slate-200`. They bypass the theme entirely.
- **Never use arbitrary values** — no `bg-[#ff0000]`, no `text-[14px]`,
  no `p-[13px]`.
- **Never use inline `style={{}}`** for anything the theme can express.

Use **semantic tokens only**, defined in `@theme` in `src/styles/app.css`
(Tailwind v4 is CSS-first — there is no `tailwind.config.js`):

```
bg-surface  bg-surface-raised  bg-surface-sunken
text-content-strong  text-content  text-content-muted  text-content-subtle
border-line
bg-brand  text-brand  text-brand-content  bg-brand-muted

status, each with a matching soft badge background:
  text-status-have     bg-status-have-soft
  text-status-low      bg-status-low-soft
  text-status-out      bg-status-out-soft
  text-status-expired  bg-status-expired-soft
  text-status-unknown  bg-status-unknown-soft

bg-danger  bg-warning  bg-success
```

Need a colour that doesn't exist? **Add a token to `@theme` first**, then use it.
Adding a token is a deliberate act — name it by meaning (`status-expired`),
never by appearance (`red-dark`).

## Why this matters here

Dark mode and the status colours are the whole visual language of this app —
have / low / out / expired appear on every screen. If those are hardcoded in
twelve components, changing one is twelve edits and you will miss three.

## Spacing, radius, typography

- Spacing: Tailwind's default scale only (`p-2`, `gap-4`, `mt-6`). No arbitrary px.
- Corners: the `squircle` utility, never `rounded-*`. Controls are
  `squircle squircle-m18`, cards and menus `squircle squircle-m3`. `rounded-pill`
  is only for capsule tags (`Badge`). No `rounded-[7px]`.
- Controls carry a 1px `border-primary/20` hairline that becomes `border-primary`
  on focus. Thin, not heavy.
- Shadow: `shadow-soft|card|float` only. No arbitrary shadows.
- Type: `text-xs` … `text-2xl`, plus `text-display` (28px) for a hero verdict.
- Weight: `font-normal|medium|semibold|bold` only.

## Components

- `shared/ui` is shadcn. Add with `pnpm exec shadcn add <name>`, then edit it
  here — do not hand-roll a primitive the registry already has.
- Controls share `rounded-control`. Buttons and inputs must never disagree.
- Links that look like buttons use `<Button asChild>`, never `buttonVariants()`
  spread onto a className.
- Style variants with `cva`, never conditional string concatenation.
- Merge classes with `cn()` so consumers can override.
- Every interactive component accepts `className` as the last override point.
- Anything tappable gets `tap-spring` for touch-down feedback (DESIGN.md §7).
- Cursors come from a base-layer rule, not `cursor-pointer` per component.

## Mobile-first, always

This app is used on a phone, one-handed, in a supermarket.

- Write base styles for mobile, add `sm:`/`md:` upward. Never desktop-first.
- Tap targets minimum **48px** (`h-12`, i.e. `size="xl"`). Hero actions `h-14`
  (`size="2xl"`). `lg` and below are dense desktop rows, never thumb targets.
- Primary actions reachable by thumb — bottom of the screen, not the top.
- Never rely on hover to reveal an action.

## Dark mode

Light is the default. Dark is opt-in, set as `data-theme="dark"` on `<html>` by
`useTheme`, and applied before paint by the inline script in `__root.tsx`.

Tokens carry both values. Components must never branch on `dark:` for colour,
and never read the theme to pick a colour. If you are writing `dark:bg-...`, the
token is missing — go define it under `:root[data-theme="dark"]`.

## Accessibility floor

- Every icon-only button has `aria-label`.
- Never colour alone to convey status — pair with an icon or text label.
- Visible focus states. Do not remove outlines.
