# PR Review Checklist

## Context
- [ ] Problem/acceptance criteria are clear.
- [ ] Diff is scoped to one purpose (no drive-by refactor/format).
- [ ] I read callers/neighbor code, not just changed lines.

## Correctness & Data
- [ ] Edge cases covered (empty/null/retry/concurrency/timezone/old data).
- [ ] Tenant/role comes from server session/membership (never client input).
- [ ] Limited/status mutations are atomic (transaction/FOR UPDATE/atomic RETURNING).

## Security
- [ ] Input validated at boundary; output escaped for sink.
- [ ] No secrets/PII in logs/errors/client payloads.
- [ ] Outbound URLs use safe fetch; webhooks verify HMAC over raw body.

## Tests & Evidence
- [ ] Behavior change has right-level test; bug fix has regression test.
- [ ] Verification is real (`command -> result`), not a claim.

## Operability
- [ ] Migration/deploy is reversible or has rollback plan.
- [ ] Logs/metrics make failure diagnosable (`requestId`, key fields).
- [ ] New env/config keys documented in manifest.
