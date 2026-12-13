# Runbook: <Service / Alert Name>

- Owner: <team/person>
- Severity: SEV-1 | SEV-2 | SEV-3
- Last verified: YYYY-MM-DD

## What This Means
Plain-language description of the symptom and user impact.

## Signal / Alert
- Alert name:
- Dashboard:
- Logs/query (include `requestId`/tenant filters):
- Related deploy/flag:

## Confirm
1. Check <dashboard/metric>.
2. Confirm scope (which tenants/endpoints/regions/versions).
3. Capture evidence (request IDs, timestamps, deploy SHA) without secrets/PII.

## Mitigate (stabilize first)
- [ ] Roll back to last known good digest/SHA
- [ ] Disable feature flag: <flag>
- [ ] Scale/restart/shed load: <safe command>
- [ ] Fail closed / read-only mode if needed

## Rollback Decision
- Roll back now if: data corruption risk, security issue, or SEV-1/2 user impact growing.
- Can forward-fix if: impact is small, fix is trivial, and rollback is riskier.

## Verify Recovery
- Error rate/latency back to baseline.
- Smoke test: <critical flow>.
- No new 4xx/5xx spike; logs clean for sample request IDs.

## Escalate
- Escalate to: <on-call/owner>
- Escalate when: mitigation fails, data/security impact confirmed, or scope unknown.
