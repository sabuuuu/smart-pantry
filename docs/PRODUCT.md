# Product context

## The one question

**"Can I cook this tonight, or do I stop at the shop on the way home?"**

Everything else in this app exists to keep the data behind that answer true.
When a feature doesn't serve it, it is out of scope until proven otherwise.

## Who uses it

A household. Usually one or two people who cook after work, forget what's in the
fridge, and throw out food because the flat is small and humid. The app is used
on a phone, one-handed, often with bad signal.

## The core loop

1. 16:00, at work. Open the app.
2. Go-to recipes, each badged **Ready** / **Missing 2** / **Missing 5**.
3. Tap one → it lists what's missing: *lait, œufs*.
4. One tap → both land on the shopping list.
5. Buy, cook, mark used with one tap each.

Step 2 must work offline and render instantly from cache.
Step 5 must cost under two seconds of effort.

## Secondary loops

- **In the shop:** search a product, instantly see have / low / out.
- **Morning digest:** "Tonight: *Pâtes au thon* is ready. *Tajine* needs 2 items."
- **Expiry nudge:** "Le fromage se périme dans 2 jours."

## Scope decisions

| Decision | Choice | Why |
|---|---|---|
| Tenancy | Household, not user | Pantries are shared. Retrofitting touches every table and query. A solo user is a household of one. |
| Catalog noun | **Products**, not ingredients | Bleach and sponges are tracked too. Recipes reference the edible subset. |
| Quantities | Status first (`in_stock`/`low`/`out`), quantity optional | Nobody logs "180 g of rice left". Precise accounting is why pantry apps get abandoned. |
| Staples | Assumed present unless marked out | Salt, oil, pepper. Without this, every recipe reads unmakeable. |
| Unit matching | Not attempted | Recipe wants 200 g flour, you have "flour: in_stock" → `have`. Your brain does the rest. |
| Collections | Household-defined, many-to-many over products | Flour is in both *Cuisine* and *Pâtisserie*. Distinct from `category` (system taxonomy). |
| Auth | Email + password, plus Google (D25) | Signing up logs you straight in. No email to wait for — the free Supabase mailer's hourly limit made magic links unreliable. |

## What kills this project

**Logging friction.** If adding a tomato takes four taps, the user stops in week
three, and then the app confidently claims there are eggs when there aren't —
worse than useless. Every design choice above fights this. Protect it.

**Gold-plating.** Households and auth are structural, so they're built now.
Roles beyond owner/member, audit logs, theme switchers, settings screens: not
until something demands them.

**Stale mapping.** Unmapped recipe ingredients show as `unknown`, never
`missing`. They must not block a verdict — surface "3 ingredients need mapping"
with a one-tap fix.

## Language

UI copy is **English**. Code, comments, commits, and docs are **English** too.

Every user-facing string lives in a message catalog and is read through `t()` —
never a literal in JSX. Catalogs are split by locale, then by functionality:
`src/shared/i18n/messages/<locale>/<namespace>.ts`. English and French are both
complete and key-for-key identical, enforced by a test; English is what renders.
`profiles.locale` carries the per-user choice. See D11.
