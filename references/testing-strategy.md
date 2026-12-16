# Rasyiqi Testing Strategy (Unit, Integration, E2E)

The goal of testing is not to chase a coverage number, but to **make the same bug unable to return**. This document extends the quality gates in [Tech Stack & Tooling](./stack-tooling.md) and is used alongside [Zero-Bug Lifecycle](./zero-bug-lifecycle.md).

---

## 1. Principles

1. **Test behavior, not implementation.** Test input → output/effect, not private function names or internal call order.
2. **Pyramid, not ice cream.** Many fast unit tests, enough integration for system boundaries, few E2E tests for money/critical flows.
3. **Deterministic.** No `sleep`, no real time, no real network. A flaky test is treated as a bug.
4. **Every bug gets a regression test.** A bug fix without a guard test means the bug will return.
5. **Tests are living documentation.** Test names describe business behavior, not method names.
6. **Risk-based depth.** Test effort follows blast radius: auth/money/tenant/data-loss paths get deeper coverage than cosmetic changes.

**Non-trivial logic floor (minimum, not a ceiling):** new/changed logic with a branch, loop, parser, money/auth/security rule, state machine, or a new script/app leaves at least one small automated test or an assert-based self-check for the changed case (plus one edge case when cheap). Trivial changes (copy/token/mechanical rename) need no new test, but still need the relevant verification. This floor never replaces deeper coverage required by risk.

| Layer | Share | Speed | What is tested |
| :--- | :--- | :--- | :--- |
| Unit | ~70% | ms | Pure functions: calculations, coupons, HMAC, sanitization, permission maps, state machines. |
| Integration | ~20% | < 1s | Route handler + real DB (test DB), transactions, tenant guard, webhook pipeline. |
| E2E | ~10% | seconds | Full flows: checkout, login/session, tenant isolation, critical admin flows. |

---

## 2. Unit Tests

```ts
import { describe, expect, it } from 'bun:test'
import { applyCoupon } from '@/core/pricing/coupon'

describe('applyCoupon', () => {
  it('rejects an expired coupon', () => {
    const result = applyCoupon({ total: 100_000, coupon: expiredCoupon, now: FIXED_NOW })
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('EXPIRED')
  })

  it('never produces a negative total', () => {
    const result = applyCoupon({ total: 1_000, coupon: bigDiscount, now: FIXED_NOW })
    expect(result.total).toBe(0)
  })
})
```

Unit rules:
- Extract business logic into **pure functions** in `core/` — do not test through Vue components.
- Test **boundaries**: 0, negative, very large numbers, empty string, unicode, timezone.
- Test **security invariants** explicitly: anti-SSRF, timing-safe compare, tenant filter, CSS escape.
- Do not mock the function under test. Mock only external dependencies (time, random, network).

---

## 3. Integration Tests (Handler + Database)

Use a **real database** (a Postgres test instance), not a mock ORM. Many bugs only appear in SQL, constraints, and transactions.

```ts
// test helper: one schema per worker, migrate once, rollback per test
export async function withTestDb(fn: (db: Db) => Promise<void>) {
  await db.execute(sql`BEGIN`)
  try {
    await fn(db)
  } finally {
    await db.execute(sql`ROLLBACK`)
  }
}
```

```ts
it('merchant B cannot read merchant A\'s product', async () => {
  await withTestDb(async (db) => {
    const a = await seedTenant(db, 'A')
    const b = await seedTenant(db, 'B')
    const product = await seedProduct(db, a.id)

    const res = await app.handle(requestAs(b.session, 'GET', `/api/products/${product.id}`))
    expect(res.status).toBe(404) // not 403: do not leak resource existence
  })
})
```

Integration rules:
- Use a **separate test DB**; never run tests against the development/production DB.
- Migrations run in CI before the suite, not while tests run.
- Test **race conditions** with `Promise.allSettled` on endpoints that change balance/stock/quota.
- Test **idempotency**: send the same webhook/job twice → effect only once.
- Test **negative authorization** more than the happy path: no session, another tenant's session, insufficient role, another tenant's resource.
- Test data is created via a **factory** that writes to the test DB, not inline literal objects. For initial data use a deterministic seed — see [Seed-First Data Law](./seed-first-law.md).

---

## 4. E2E Tests (Playwright)

E2E only for flows whose failure stops the business.

Mandatory scenarios:
1. **Checkout**: select product → create order → verified `PAID` webhook → correct balance/entitlement.
2. **Auth lifecycle**: register → verify → login → access protected route → logout → session dead.
3. **Tenant isolation**: account B cannot open account A's resource URL.
4. **Critical admin flow**: change price/stock → appears publicly → safe rollback.

```ts
// playwright.config.ts
export default defineConfig({
  testDir: 'src/__tests__/e2e',
  retries: process.env.CI ? 1 : 0, // retry only to detect flakes, not to hide them
  use: { baseURL: process.env.E2E_BASE_URL, trace: 'on-first-retry' },
  webServer: { command: 'bun run preview', url: process.env.E2E_BASE_URL, reuseExistingServer: !process.env.CI },
})
```

E2E rules:
- Seed data via API/CLI, not layered UI clicks.
- Do not depend on frequently changing copy text; use `data-testid`.
- Visual regression screenshots only for stable pages, not pages with animations/relative time.
- Every E2E must run in parallel (unique data per test).

---

## 5. Determinism: Time, Random, Network

- **Time**: inject `now()` or use a fake clock. Do not call `Date.now()` directly in business logic.
- **Random**: inject RNG or an explicit seed for codes/tokens.
- **Network**: inject the fetcher; for external HTTP use a local mock server. Never call a real provider in CI.
- **Timezone**: set `TZ=Asia/Jakarta` in CI and test `+07:00` cases plus day rollover.

---

## 5b. Risk-Based Test Matrix

Pick the minimum test layer by risk, not habit:

| Risk / change | Minimum evidence |
| :--- | :--- |
| Auth/RBAC/session/tenant boundary | Integration tests for allow + deny (other tenant/role/no session) + regression |
| Money/billing/refund/webhook | Unit for calculation/state + integration for idempotency/concurrency + E2E for critical checkout |
| Data migration/schema | Migration up on prod-like data + rollback/restore plan + read/write smoke |
| Concurrency/limits/idempotency | `Promise.allSettled` race test proving single effect |
| External integration (HTTP/email/payment) | Contract test with mocked boundary + timeout/retry/idempotency cases |
| UI flow | Browser/E2E or explicit manual repro + console/network clean |
| Pure logic/util | Unit tests incl. edge cases |

If blast radius is unclear, treat it as high.

## 6. Coverage & Quality Gates

Coverage is an indicator, not a target. What is required:

- **Security 100%**: `safeOutboundFetch`, `resolveClientIp`, `safeCompareStrings`, `verifySettledAmountAndCurrency`, `normalizeCssEscapes`, tenant guard.
- **Logic ≥ 85%**: price/coupon/tax calculations, quotas, order state machine, RBAC permission map.
- **No** coverage drop in changed files (ratchet), unless explained in the PR.

### 6b. Quality Signals Beyond Coverage (More Accurate)

Use these to judge whether tests actually protect behavior:

| Signal | What it measures | How to use / target |
| :--- | :--- | :--- |
| **Mutation score (mutation testing)** | Whether tests fail when small code changes (mutants) are injected | Run on critical pure logic (`core/`, pricing, permissions, state machines). Prioritize surviving mutants; target a high score on critical modules (team baseline, e.g. ≥80%) rather than a global vanity number. |
| **Requirement / acceptance-criteria coverage** | Whether important business scenarios are tested | Map tests to the Mini-Spec/acceptance criteria (happy path, error path, edge case). Critical flows must have explicit test IDs/cases; "covered by code coverage" is not enough. |
| **Defect escape rate** | Bugs found after release / total bugs | Track per release. Rising escapes in an area means tests are missing the real failure mode; add regression + strengthen assertions. |
| **Regression rate** | How often fixed bugs reappear | Any reopened/regressed bug = missing or weak regression test. Target near-zero regressions on critical paths. |
| **Flaky test rate** | % of non-deterministic test runs | Treat as test debt (see §7). Target 0 flaky tests in required CI gates. |

```json
{
  "scripts": {
    "test": "bun test src/__tests__/unit --timeout 30000 --parallel=1",
    "test:coverage": "bun test --coverage",
    "test:e2e": "playwright test"
  }
}
```

Gates before merge:
1. `bun run typecheck` → 0 errors.
2. `bun run lint` → 0 warnings.
3. `bun test` → all pass, < 30 seconds for unit.
4. Security coverage 100%, logic ≥ 85%.
5. Critical E2E passes in CI.
6. No unresolved flaky test in required suites (flaky rate 0 for required gates).
7. Changed critical logic has acceptance-criteria coverage; mutation testing run/reviewed when the module is pure and high-risk.

---

## 7. Flaky Test Policy

A flaky test is debt that hides real bugs.

- Do not add `retry` to make a test green.
- Flaky tests are moved to a quarantine list, given a ticket, and **fixed in the same sprint**.
- Common causes: `sleep`, real time, interdependent test order, global data, fixed ports, animations.
- If a bug cannot be reproduced, add logging/observability, do not delete the test.

---

## 8. Contract, Property & Performance Tests (Senior Extras)

- **Contract tests (API/events):** validate provider responses against OpenAPI/JSON Schema and keep consumer-facing examples; a breaking contract change fails CI. Pair with the expand-contract deprecation rule (see [Deployment & CI/CD](./deployment-cicd.md) §11).
- **Property-based / fuzz testing:** for parsers, validators, money/math, and state machines, generate many inputs (fast-check or similar) to find edge cases example tests miss. Seed/reproduce failures deterministically.
- **Load / stress / soak (when perf matters):** run a small k6/autocannon script for critical endpoints before release; record baseline p95/p99, error rate, and saturation. Re-run after significant changes and compare to the baseline (no "feels fast").
- **Profiling on evidence:** when a budget/regression is breached, profile (CPU/heap/query plan) before optimizing; attach the before/after measurement.

## 9. Anti-Patterns

- Snapshotting entire pages to chase coverage.
- Mocking the database and then claiming "integration test".
- Testing trivial getters/setters with no business value.
- Tests that always pass because of empty assertions (`expect(true)`).
- Running tests against a shared production/development DB.
- Hiding errors with empty `try/catch` in tests.
- Testing private implementation (internal function names) so every refactor breaks the test.

---

## 10. Checklist

- [ ] Business logic lives in pure functions and has boundary unit tests.
- [ ] Security helpers have 100% coverage and explicit attack cases.
- [ ] Integration tests use a real, separate DB + rollback.
- [ ] Negative authorization tests exist (no session, other tenant, insufficient role).
- [ ] Race condition (`Promise.allSettled`) and idempotency tests exist.
- [ ] E2E covers checkout, auth lifecycle, and tenant isolation.
- [ ] Time/random/network are injected; no `sleep` or real network in CI.
- [ ] Every bug fix ships with a regression test.
- [ ] Flaky tests are quarantined and fixed, not retried.
- [ ] Acceptance criteria / critical scenarios mapped to tests (not coverage-only).
- [ ] Critical pure logic reviewed with mutation testing when practical; surviving mutants addressed or justified.
- [ ] Contract tests cover public API/event schemas; breaking changes fail CI.
- [ ] Perf-critical endpoints have a baseline (p95/p99, error rate) and are re-checked after significant changes.
- [ ] Defect escapes/regressions reviewed after release and fed back into tests.
- [ ] All quality gates green before merge.
