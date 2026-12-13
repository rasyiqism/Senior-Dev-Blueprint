# Code Review & Mentoring

Senior impact is multiplied through review: catching defects, preserving context, and teaching judgment. A review is not style nitpicking; it is a risk check against the real system.

---

## 1. Review Priorities (in order)

1. **Correctness & blast radius** — does it do what was asked, and what else can it break?
2. **Security & data integrity** — auth/RBAC/tenant, validation, secrets, idempotency, atomic writes.
3. **Operability** — logs/metrics, rollback, migrations, feature flags, failure modes.
4. **Tests & verification** — evidence, regression for bugs, realistic assertions.
5. **Maintainability** — smallest diff, local conventions, naming, dead code, modularity.
6. **Performance** — only where the path is hot or the cost is obvious (N+1, unbounded load).

Do not block on personal taste when an existing convention is safe and consistent.

## 2. Reviewer Checklist

**Context**
- [ ] I understand the problem/acceptance criteria and the affected user/data flow.
- [ ] I read the diff and the surrounding code (callers, schema, tests), not just the changed lines.
- [ ] Scope is coherent (one purpose). Drive-by refactors/renames/formatting are called out.

**Correctness / Data**
- [ ] Edge cases handled: empty/null, retries/timeouts, concurrency, timezone/currency, old data.
- [ ] Multi-tenant/auth: `tenantId`/role derived from session/membership, never trusted from client.
- [ ] Writes are atomic where limits/status/races exist (`transaction`, `FOR UPDATE`, atomic `UPDATE ... RETURNING`).

**Security**
- [ ] Input validated at boundary (Zod/validator); output encoded/escaped for its sink.
- [ ] No secret/PII leak in logs, errors, or client payloads. New env keys are in `config/env.manifest.json`.
- [ ] Outbound HTTP uses `safeOutboundFetch`; webhooks verify HMAC over raw body; file/URL inputs constrained.

**Tests / Evidence**
- [ ] Behavior change has a test at the right level; bug fix has a regression test.
- [ ] Tests prove the contract (not implementation details/mocks of the thing under test).
- [ ] Claimed verification is specific (`command -> result`), not "should work".

**Operability / Rollback**
- [ ] Migration is expand→migrate→contract or safely reversible; rollback path is stated.
- [ ] New failure mode has an observable signal (structured log/metric/alert) and a safe default.

## 3. How to Give Feedback

Use an actionable format:

```text
[severity: blocker|major|minor|nit] <file:line or area>
Why: <risk/impact, grounded in code>
Suggestion: <concrete fix or question>
```

- **Be specific.** Point to the file/line and the failure mode, not "this feels wrong".
- **Distinguish fact from preference.** Mark nits as nits; don't force rewrites for taste.
- **Offer a path.** Suggest the smallest safe fix or a question that unblocks.
- **Acknowledge good judgment.** Reinforce good tests, clear naming, and risk reduction.

## 4. Reviewing AI / Junior Output

Assume the code is plausible, not correct. Verify:
- APIs/config flags exist in the installed version (not hallucinated).
- The change follows existing repo conventions (no parallel pattern invented).
- No silent scope leak, weakened tests, swallowed errors, or fake verification.
- "Works on happy path" is not enough—check failure, auth, and tenant boundaries.

When asking for changes, teach the *why* (the invariant/risk) so the same class of bug does not return.

## 5. Approval Standard

- **Approve** when risk is acceptable, evidence exists, and remaining nits are non-blocking.
- **Request changes** for correctness, security/data-loss, missing regression, or unverifiable claims.
- **Block/ask** when a one-way-door action (destructive migration, data deletion, deploy, secret rotation) lacks rollback/confirmation.

A senior review leaves the codebase safer and the author more capable.
