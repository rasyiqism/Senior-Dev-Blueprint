# Decision Records (ADR / RFC-Lite)

Code shows *what*; decisions record *why*. Senior engineers capture context and trade-offs so future changes (and AI agents) don't repeat old mistakes.

---

## 1. When to Write One

Write a short ADR/RFC-lite when a change is hard to reverse or easy to misunderstand:

- New dependency/service, data model, or cross-module contract.
- Security/auth/tenant model, money/billing, or data-retention decision.
- One-way door: destructive migration, public API contract, infra/cost commitment.
- Choosing between real alternatives with meaningful trade-offs.
- A non-obvious constraint ("why we did NOT use X").

Skip for obvious, local, two-way-door changes.

## 2. ADR-Lite Template

Store as `docs/decisions/NNN-YYYY-MM-DD-short-title.md` (or append to `docs/decisions.md`). Keep it one screen.

```md
# NNN - <Title>
- Status: proposed | accepted | superseded | deprecated
- Date: YYYY-MM-DD
- Owners: <name/team>
- Related: <issue/PR/incident>

## Context
What problem, constraint, or trigger? (user need, incident, scale, cost, deadline)

## Options Considered
1. **A (chosen/considered)** - pros / cons / cost / risk
2. **B** - pros / cons / cost / risk
3. **Do nothing** - when acceptable

## Decision
What we chose and the decisive reason (trade-off).

## Consequences
- Positive:
- Negative / debt accepted:
- Reversibility: two-way | one-way (rollback/exit plan)

## Verification / Rollout
How we know it works (tests, metrics, canary/flag) and how to roll back.
```

## 3. Trade-Off Matrix (use in Options)

Score options against the real constraint, not taste:

| Criterion | Option A | Option B |
| :--- | :--- | :--- |
| Correctness / data safety |  |  |
| Security / tenant isolation |  |  |
| Complexity / operability |  |  |
| Performance / cost |  |  |
| Delivery time / reversibility |  |  |

The "best" option is the smallest one that satisfies the invariants. State what you are giving up.

## 4. Rules

- **Record facts and constraints**, not vibes. Link evidence (benchmark, incident, doc).
- **One decision per record.** Update status when superseded; don't rewrite history.
- **Make the exit plan explicit** for one-way doors (rollback, data backfill, flag).
- **Keep it discoverable.** Reference the ADR in the PR/commit and `docs/progress.md`.
