# Docs

| File | Loaded | Purpose |
|---|---|---|
| `../AGENTS.md` | always | Entry point. Read first, every time. |
| `../.agents/rules/architecture.md` | always | Layer boundaries, feature structure, tenancy guard |
| `../.agents/rules/code-style.md` | always | File size, reuse protocol, TS rules |
| `../.agents/rules/design-system.md` | always | Tailwind token rules, no hex |
| `PRODUCT.md` | on demand | Why this exists, the core loop, scope |
| `ARCHITECTURE.md` | on demand | Layers in depth, feature anatomy, request flow |
| `DATA-MODEL.md` | on demand | Tables, columns, the readiness engine |
| `DESIGN-SYSTEM.md` | on demand | Token definitions and usage table |
| `COMPONENTS.md` | on demand | Shared component registry — read before creating |
| `PHASES.md` | on demand | What to build next. Contains the current phase. |
| `DECISIONS.md` | on demand | Why things are the way they are |
| `../SETUP.md` | on demand | Phase 0 runbook — scaffold to green CI |

## Keeping these honest

Stale docs are worse than no docs — an agent follows them confidently into the
wrong pattern. Two habits:

- Update the doc in the **same commit** as the code. Never "later".
- When a doc turns out to be wrong during a task, fix it before continuing.

`COMPONENTS.md` and `PHASES.md` rot fastest because they change every session.
If either drifts from reality twice, treat that as a signal to simplify them, not
to try harder.

## Files that must stay short

`AGENTS.md` and everything in `.agents/rules/` are loaded into context on every
request, and Antigravity caps each rules file at 12,000 characters. Anything past
that is silently dropped. Keep rules imperative and short; put explanation in
`docs/`.
