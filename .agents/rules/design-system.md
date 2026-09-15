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
text-content  text-content-muted  text-content-subtle
border-line
bg-brand  text-brand  bg-brand-muted
bg-status-have  bg-status-low  bg-status-out  bg-status-expired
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
- Radius: `rounded-sm|md|lg|full` mapped in `@theme`. No `rounded-[7px]`.
- Type: `text-xs` … `text-2xl` only. No arbitrary font sizes.
- Weight: `font-normal|medium|semibold|bold` only.

## Components

- Prefer a shadcn/ui primitive over hand-rolled markup.
- Style variants with `cva`, never conditional string concatenation.
- Merge classes with `cn()` so consumers can override.
- Every interactive component accepts `className` as the last override point.

## Mobile-first, always

This app is used on a phone, one-handed, in a supermarket.

- Write base styles for mobile, add `sm:`/`md:` upward. Never desktop-first.
- Tap targets minimum `h-11` (44px).
- Primary actions reachable by thumb — bottom of the screen, not the top.
- Never rely on hover to reveal an action.

## Dark mode

Tokens carry both values. Components must never branch on `dark:` for colour.
If you are writing `dark:bg-...`, the token is missing — go define it.

## Accessibility floor

- Every icon-only button has `aria-label`.
- Never colour alone to convey status — pair with an icon or text label.
- Visible focus states. Do not remove outlines.
