Design System & Global Styling Specification

> **Implementation note.** This document is the art direction. The code is
> Tailwind **v4**, which is CSS-first: there is no `tailwind.config.js`, and the
> `@tailwind base/components/utilities` directives in §6 do not apply. Every
> value below lives in the `@theme` block of `src/styles/app.css`, exposed as a
> semantic token — so components write `bg-status-have-soft`, never
> `bg-[#E3EFE7]`. Dark mode, which this document does not cover, is opt-in via
> `data-theme="dark"`. See D17 in `docs/DECISIONS.md`.

Core Philosophy: "Can I cook this tonight, or do I stop at the shop?"

The interface must answer this question in under 200 milliseconds of visual scan time, operated one-handed on a crowded commute.

1. Visual DNA & Aesthetic Direction

The design blends warm culinary editorial elegance with the high-clarity bento-card UI shown in the visual references:

Card-centric containment: Information is packaged into pillowed, soft-cornered containers (rounded-2xl to rounded-3xl).

Tactile pill tags: Statuses, counts, and ingredient tags use rounded capsule badges (rounded-full) with gentle contrast.

Warm, organic minimalism: Grounded by #4B3935 (Roast Espresso) and #F0E7D5 (Warm Oat Linen), avoiding cold clinical grays and eye-searing fluorescent alerts.

Glanceability over density: Large verdict badges, distinct micro-typography, and thumb-friendly hit targets ($\ge 48\text{px}$).

2. Color Palette & Semantic Tokens

2.1 Core Brand Palette

Token Name

Hex Code

Role / Usage

--color-roast-900

#322522

Deepest contrast, primary headings, emphasized verdicts

--color-roast-base

#4B3935

Brand Primary: Headings, primary icons, solid buttons

--color-roast-muted

#786460

Secondary copy, sublabels, inactive state icons

--color-roast-faint

#A69591

Subtle borders, placeholder text, disabled outlines

--color-oat-base

#F0E7D5

Brand Canvas: Main app background, subtle card tint

--color-oat-surface

#F7F2EA

Secondary surface, search bar input background

--color-surface-white

#FBF7F0

Primary elevated cards (pop against Oat background). Warm off-white, not pure white: a long list of #FFFFFF cards on oat glared.

2.2 Semantic Verdict & Status Palette

Status colors are tuned to be harmonious with the warm earth-toned palette (no neon alerts):

Semantic State

Token

Hex

Badge Bg

Meaning & App Usage

Ready / In Stock

--status-ready

#2D5A3F

#E3EFE7

"Cook tonight", All ingredients present

Low / Missing Few

--status-warning

#B46B1C

#FBEFD9

"Missing 1–2", Low stock nudge

Out / Missing Many

--status-danger

#A8382A

#F8E4E1

"Missing 3+", Product marked out

Unknown / Needs Map

--status-neutral

#5F6062

#E8E8E9

Unmapped ingredients, staples assumed

3. Typography Scale

Clean geometric modern sans with warm humanist letterforms (e.g., Plus Jakarta Sans, Inter, or system -apple-system, BlinkMacSystemFont, "Segoe UI").

--font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
--font-display: "Plus Jakarta Sans", sans-serif; /* SemiBold to Bold for verdicts */


Role

Size

Weight

Tracking

Line Height

Usage

Display / Verdict

28px (1.75rem)

700 (Bold)

-0.02em

1.2

Hero recipe status, digest headline

Title Medium

20px (1.25rem)

600 (SemiBold)

-0.01em

1.3

Recipe title, collection name

Body Prominent

16px (1.0rem)

500 (Medium)

0em

1.4

Product names, ingredient list items

Body Muted

14px (0.875rem)

400 (Regular)

0em

1.45

Explanatory microcopy, category tags

Badge / Pill

12px (0.75rem)

700 (Bold)

+0.02em

1.0

READY, MISSING 2, LOW

4. Elevation, Radii & Depth

To match the soft, pillowy depth seen in modern editorial apps:

/* Border Radii */
--radius-pill: 9999px;   /* Badges, pill buttons, floating pills */
--radius-card: 20px;     /* Standard content & recipe cards */
--radius-modal: 28px;    /* Bottom sheets, major dialogs */
--radius-input: 14px;    /* Search fields, product quick-pickers */

/* Shadows */
--shadow-soft: 0 4px 20px -2px rgba(75, 57, 53, 0.06);
--shadow-card: 0 8px 30px -4px rgba(75, 57, 53, 0.08);
--shadow-float: 0 16px 40px -8px rgba(75, 57, 53, 0.16);


5. Component Patterns for Core Workflows

5.1 The Recipe Verdict Card (Step 2 of Core Loop)

Rendered instantly from cache. Designed for quick thumb navigation.

+-------------------------------------------------------------+
| [ White Card: rounded-2xl, shadow-soft, p-4, bg-white ]     |
|                                                             |
|  Pâtes au thon                              [ READY ]       |
|  Quick dinner • 15 min                      (Green Pill)    |
|                                                             |
|  +-------------------------------------------------------+  |
|  | All 4 ingredients in pantry                          |  |
|  +-------------------------------------------------------+  |
+-------------------------------------------------------------+

+-------------------------------------------------------------+
|  Tajine de poulet                      [ MISSING 2 ]        |
|  Weekend • 50 min                       (Amber Pill)        |
|                                                             |
|  Missing: Citron confit, Coriandre                          |
|  [ + Add missing to Shopping List (1-Tap) ]                 |
+-------------------------------------------------------------+


Card Container: Surface white (#FBF7F0, warm off-white) on top of canvas (#F0E7D5).

Verdict Badges:

Ready: bg-[#E3EFE7] text-[#2D5A3F]

Missing 1–2: bg-[#FBEFD9] text-[#B46B1C]

Missing 3+: bg-[#F8E4E1] text-[#A8382A]

Unmapped warning: Subdued pill bg-[#E8E8E9] text-[#5F6062] labeled 1 to map (never blocks the card).

5.2 The 1-Tap Shopping List Row (Step 4 & 5 of Core Loop)

Sub-two-second interaction cost.

Row Height: 56px minimum for rapid thumb tapping.

States:

Unchecked: Bold product label, roast espresso text (#4B3935), large circular check target with 2px subtle roast border.

Checked (Bought): Strikethrough, muted tone (#A69591), instant tactile spring animation.

Quick-delete/Move to pantry: Instant optimistic update without confirmation modals.

5.3 Product Pantry Status Pill (In the Shop Loop)

Status-first selection: in_stock / low / out.

[  ✓ Have  ]   [  ! Low  ]   [  ✕ Out  ]


A segmented 3-way toggle button with h-11, rounded-full, and high touch feedback.

Selected state turns solid #4B3935 with crisp #F0E7D5 text.

5.4 Primary Actions & Floating CTA

Primary Button: Solid #4B3935 background, text #F0E7D5, h-12 or h-14, rounded-full, active scale effect (transform: scale(0.97)).

Secondary / Ghost Button: Border 1.5px solid #4B3935, text #4B3935, transparent background.

Floating Bar (One-handed navigation): Frosted pill dock fixed to bottom:

background: rgba(240, 231, 213, 0.88);
backdrop-filter: blur(16px);
border: 1px solid rgba(75, 57, 53, 0.12);


6. CSS & Tailwind Code Setup

6.1 Tailwind Configuration Fragment (tailwind.config.js)

/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          roast: '#4B3935',
          'roast-dark': '#322522',
          'roast-muted': '#786460',
          'roast-faint': '#A69591',
          oat: '#F0E7D5',
          'oat-surface': '#F7F2EA',
        },
        status: {
          ready: '#2D5A3F',
          'ready-bg': '#E3EFE7',
          warning: '#B46B1C',
          'warning-bg': '#FBEFD9',
          danger: '#A8382A',
          'danger-bg': '#F8E4E1',
          neutral: '#5F6062',
          'neutral-bg': '#E8E8E9',
        },
      },
      borderRadius: {
        'card': '20px',
        'modal': '28px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(75, 57, 53, 0.06)',
        'card': '0 8px 30px -4px rgba(75, 57, 53, 0.08)',
        'float': '0 16px 40px -8px rgba(75, 57, 53, 0.16)',
      },
    },
  },
};


6.2 Base Utility Styles (globals.css)

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    background-color: #F0E7D5;
    color: #4B3935;
    font-family: -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
  }
}

@layer components {
  /* Fast 1-tap micro-spring interaction */
  .tap-spring {
    transition: transform 120ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 120ms ease;
  }
  .tap-spring:active {
    transform: scale(0.96);
    opacity: 0.9;
  }

  /* Badge Pills */
  .badge-pill {
    @apply inline-flex items-center px-3 py-1 text-xs font-bold rounded-full tracking-wide uppercase;
  }
  
  .badge-ready {
    @apply bg-status-ready-bg text-status-ready;
  }
  
  .badge-warning {
    @apply bg-status-warning-bg text-status-warning;
  }
  
  .badge-danger {
    @apply bg-status-danger-bg text-status-danger;
  }
}


7. Friction-Fighting Guidelines (For Developers)

No multi-step confirmations: Marking a product "used" or "in cart" executes on touch down with optimistic local cache update.

Thumb zone adherence: All primary toggles, verdict cards, and bottom actions sit inside the bottom 60% of the screen.

Offline rendering priority: No spinners on launch. The oat canvas and cached white recipe cards render immediately, then hydrate.