# Rasyiqi Observability & Incident Response

A system you cannot observe cannot be trusted. Observability is not "install Sentry and done"; it answers three questions: **what happened, where, and why**—without guessing or adding logs in a panic.

---

## 1. Three Pillars

| Pillar | Answers | Minimal tool |
| :--- | :--- | :--- |
| **Logs** | What happened on one request/event? | Structured JSON logs to stdout |
| **Metrics** | How often/fast/slow in aggregate? | Counters, histograms, gauges |
| **Traces** | Where does time go across a request? | Span per query/HTTP call |

Start with logs + metrics; add tracing when there are many services/IO. Do not postpone structured logging until production.

---

## 2. Structured Logs

One JSON line per event, not a concatenated string.

```ts
type Level = 'debug' | 'info' | 'warn' | 'error'

export function log(level: Level, event: string, fields: Record<string, unknown> = {}) {
  const line = {
    ts: new Date().toISOString(),
    level,
    event,
    service: process.env.SERVICE_NAME,
    release: process.env.GIT_SHA,
    ...fields,
  }
  // redact sensitive fields before writing
  process.stdout.write(JSON.stringify(redact(line)) + '\n')
}
```

Rules:
- **Must** include `requestId` (generated at the edge/middleware) and, when relevant, `userId`/`tenantId` (hashed if needed).
- **Cross-service/job correlation**: pass `requestId`/`traceId` to outbound HTTP, queue payloads, webhooks, and workers. One user request must be traceable from API log → job → email. Do not create a new ID mid-flow.
- **Do not** log passwords, tokens, cookies, API keys, card data, or raw PII. Centralized redaction, not memory.
- Levels: `debug` (local), `info` (business events), `warn` (degradation, retry), `error` (failures needing attention).
- Log once at the boundary (handler/worker), do not repeat the same log in every layer.
- Include duration (`ms`), status code, and a stable error `code`—not just `error.message`.

---

## 3. Error Tracking

- Send server + client errors to the tracker (e.g. Sentry) with `release`/`GIT_SHA`, environment, and `requestId`.
- **Source maps** are uploaded at build so stack traces are readable; do not publish raw source maps if not needed.
- Group by fingerprint (error + location), not raw messages containing IDs.
- Catch errors at boundaries: HTTP handlers, worker jobs, Vue `onErrorCaptured`/error boundary.
- Do not send sensitive data to the tracker; use `beforeSend` to scrub.
- Mark **expected** errors (4xx validation) so they do not flood alerts.

---

## 4. Metrics

Use the **RED** pattern for endpoints and **USE** for resources:

| Pattern | Metrics |
| :--- | :--- |
| RED | Rate (req/sec), Errors (5xx & 4xx), Duration (p50/p95/p99) |
| USE | Utilization, Saturation, Errors (CPU, RAM, DB connections, disk) |

Required business metrics (few but meaningful):
- orders created vs paid, checkout failure rate;
- failed logins, 403 tenant-boundary;
- job queue depth & age;
- emails sent/failed/bounced;
- webhooks received/rejected.

Rules:
- **Low cardinality**: do not make `userId`/`orderId` metric labels.
- Histograms for latency, not just averages (averages hide the tail).
- Alerts based on user symptoms (error rate, latency, aging queues), not just 80% CPU.

---

## 5. Health Checks

```ts
// liveness: process alive, NO dependencies
GET /healthz -> 200 { ok: true }

// readiness: ready to receive traffic
GET /readyz -> check DB (SELECT 1), cache, and critical dependencies
             -> 200 if ready, 503 if not
```

- A liveness check that queries the DB will cause a restart loop when the DB is down—do not.
- Readiness may fail temporarily; the load balancer stops sending traffic.
- Do not leak version/internal details in public responses.

---

## 6. Audit Log (Security)

Different from application logs: an audit log is a record of **who did what**, durable and not user-modifiable.

Record at minimum:
- successful/failed login, logout, password reset, role changes;
- creation/revocation of API tokens & sessions;
- sensitive data changes (prices, payouts, tenant configuration);
- denied access (403) and cross-tenant boundary attempts.

Store `actorUserId`, `tenantId`, `action`, `targetType`, `targetId`, `ipHash`, `createdAt`. Do not store excessive PII. Retention per policy (e.g. 90–365 days).

---

## 7. SLO, SLI & Error Budget

Alerts and priorities need a reliability target, not gut feel. Define a small set of **SLIs** (what you measure) and **SLOs** (the target) per critical user journey.

| SLI (measure) | Example SLO (target) | Notes |
| :--- | :--- | :--- |
| Availability (success rate) | 99.9% of checkout requests succeed (non-4xx) over 30 days | Measure at the edge/load balancer, not only in-process. |
| Latency | p95 < 400ms, p99 < 1s for `GET /products` over 30 days | Use histograms; track p95/p99, not averages. |
| Correctness | 99.99% of webhooks processed without data mismatch | Reconcile against provider; count silent corruption. |
| Freshness | 99% of jobs start within 60s of enqueue | Queue age is a user symptom. |

Rules:
- **Pick 2-4 SLOs per critical flow** (login, checkout, payment, webhook, core API). Do not SLO everything.
- **Error budget** = `1 - SLO` (e.g. 99.9% → 43.2 min/month). It is the allowed unreliability.
- **Burn-rate alerts** (preferred over static thresholds): page when fast burn threatens the budget (e.g. 14.4x over 5m/1h = budget gone in ~2 days) and ticket on slow burn (e.g. 1x over 3 days). Keep a few symptom thresholds (5xx spike, readiness down) as safety nets.
- **Budget policy**: budget healthy → ship normally. Budget burning fast → freeze risky launches, prioritize reliability. Budget exhausted → feature freeze for that service until the cause is fixed and budget recovers; only reliability/security fixes ship.
- **Ownership**: every SLO has an owner, a dashboard, and a runbook link. Review SLOs quarterly or after major architecture changes.
- Record SLOs and the current budget status in `docs/architecture.md` / the runbook; make the decision (ship vs stabilize) explicit in incident/release notes.

## 8. Alerts & On-Call

A good alert: **a symptom the user experiences**, **actionable**, and **tied to an SLO or a clear safety threshold**.

Example initial thresholds (adjust to baseline):
- 5xx error rate > 2% for 5 minutes (or SLO fast-burn);
- p95 latency of critical endpoints > 1s for 10 minutes (or latency SLO burn);
- oldest job in the queue > 5 minutes;
- webhook failures > 5% for 10 minutes;
- failed logins spike 10× baseline.

Rules:
- Every alert has a **runbook**: what it means, how to check, how to mitigate, when to roll back.
- Avoid per-error alerts; aggregate and deduplicate.
- Distinguish pages (need immediate response) from tickets (non-urgent). Page only for user-impacting/SLO-burning issues.
- Review alerts after incidents: remove ones that are never actionable.

---

## 8. Frontend Observability

- Report **Web Vitals** (LCP, INP, CLS) from real users, with sampling.
- Catch global errors + `unhandledrejection`; send them with release & route.
- Measure critical funnels (start checkout → pay) without sending PII.
- Respect consent/privacy: do not send personal data to third-party analytics without a basis.

---

## 9. Incident: Short Flow

1. **Detect** (alert/report) → open an incident, assign one incident commander.
2. **Mitigate first, root cause later**: roll back, feature flag off, scale up, or disable the failing job.
3. **Communicate** status to users/team regularly and honestly.
4. **Verify** recovery via metrics & smoke tests.
5. **Blameless postmortem**: timeline, root cause, why it slipped through, remediation actions with owner & deadline.

Full flow and templates: [Incident Response & Postmortem](./incident-postmortem.md), [`assets/runbook-template.md`](../assets/runbook-template.md), [`assets/postmortem-template.md`](../assets/postmortem-template.md).

### Operational & Recovery for the Support Team

- **Runbook per integration**: symptoms, how to check health, manual retry, vendor contacts, and kill switch—not just alert names.
- **Tracing**: support can look up `requestId`, user/tenant, job, and webhook in one view; do not make them read raw logs.
- **Safe manual retry**: permission-gated, idempotent, reasoned, and audited (see [Background Jobs](./background-jobs-queue.md) §7).
- **Graceful degradation**: when an external service is down, show an honest limited status and keep serving core features; do not let one provider take down the whole application.
- **Status & communication**: internal/public status page, recovery estimates, and post-incident notes.
- **Recovery verification**: run smoke tests and data reconciliation, not just confirm the alert stopped.

---

## 10. Checklist

- [ ] Structured JSON logs with `requestId`, `release`, and PII redaction.
- [ ] `requestId`/`traceId` passed to outbound calls, queue payloads, webhooks, and workers (one flow traceable end to end).
- [ ] Error tracker receives server + client errors with source maps.
- [ ] RED + USE metrics + key business metrics; controlled cardinality.
- [ ] `/healthz` without dependencies; `/readyz` checks critical dependencies.
- [ ] Audit log for auth events & sensitive changes, clear retention.
- [ ] SLO/SLIs defined for critical flows (owner, dashboard, error budget) and recorded.
- [ ] Symptom/SLO-burn alerts with runbooks, not noisy.
- [ ] Web Vitals & frontend errors monitored.
- [ ] Incident flow + blameless postmortem exist (owner, timeline, action items).
