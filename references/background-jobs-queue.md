# Rasyiqi Background Jobs & Queue Specification

Slow, unreliable, or repeatedly failing work **must not** run inside an HTTP request. Requests must be fast and repeatable; heavy work moves to a queue with observable status.

---

## 1. When to Use a Queue

Use jobs for:
- email/notifications, outbound webhooks, third-party API calls;
- image/PDF/report generation, media resize/upload;
- data migration backfills, payment reconciliation;
- scheduled work (cron: daily reports, subscription expiry, reminders).

Do not use jobs for:
- things that must be **atomic** with the response (e.g. input validation, core transaction writes);
- work whose result the user needs immediately (unless there is a clear "processing" status).

**Outbox pattern**: if a job must be created together with business data, write the job to the same table **inside** the same transaction. Do not enqueue to an external broker before commit—it can send jobs for failed transactions.

---

## 2. Delivery Semantics

- **At-least-once** is the realistic default. Assume every job can run more than once.
- **Exactly-once is nearly impossible**; the correct thing is **at-least-once + idempotent handler**.
- Handlers must check state before acting: "already sent?", "already paid?", "has this job key already been processed?".

---

## 3. Database-Backed Queue Schema

For small–medium scale, a Postgres queue is enough and removes an extra broker.

```sql
CREATE TABLE jobs (
  id            bigserial PRIMARY KEY,
  type          text NOT NULL,
  payload       jsonb NOT NULL,
  idempotency_key text UNIQUE,          -- NULL if uniqueness is not required
  status        text NOT NULL DEFAULT 'pending', -- pending|running|done|failed|dead
  attempts      int  NOT NULL DEFAULT 0,
  max_attempts  int  NOT NULL DEFAULT 8,
  run_at        timestamptz NOT NULL DEFAULT now(),
  locked_at     timestamptz,
  locked_by     text,
  last_error    text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX jobs_claim_idx ON jobs (status, run_at)
  WHERE status = 'pending';
```

Claim jobs atomically with `FOR UPDATE SKIP LOCKED` so many workers do not contend:

```sql
WITH claimed AS (
  SELECT id FROM jobs
  WHERE status = 'pending' AND run_at <= now()
  ORDER BY run_at
  LIMIT $1
  FOR UPDATE SKIP LOCKED
)
UPDATE jobs j
SET status = 'running', locked_at = now(), locked_by = $2, attempts = attempts + 1
FROM claimed
WHERE j.id = claimed.id
RETURNING j.*;
```

---

## 4. Worker

```ts
const WORKER_ID = `${process.env.HOSTNAME}:${process.pid}`
let running = true

while (running) {
  const jobs = await claimJobs(10, WORKER_ID)
  if (jobs.length === 0) { await sleep(1000); continue }

  await Promise.allSettled(jobs.map(async (job) => {
    try {
      await runHandler(job.type, job.payload)
      await markDone(job.id)
    } catch (err) {
      const retry = job.attempts < job.maxAttempts
      await markFailed(job.id, err, retry ? backoff(job.attempts) : null)
    }
  }))
}

process.on('SIGTERM', () => { running = false }) // stop claiming new jobs, finish the ones running
```

Worker rules:
- **Idempotent**: safe to run twice. Use `idempotency_key` or check state in the DB.
- **Exponential backoff + jitter**: `min(cap, base * 2^attempts) * (0.5 + random()/2)`. Avoid simultaneous retries.
- **Attempt limit**: after `max_attempts`, move to `dead` and fire an alert—do not retry forever.
- **Per-job timeout**: a hanging job must be considered failed and recovered.
- **Visibility timeout**: a `running` job whose `locked_at` is too old is returned to `pending` by the sweeper.
- **Graceful shutdown**: stop claiming, finish active jobs, release locks.
- **Logging**: `jobId`, `type`, `attempt`, `duration`, `outcome` (without sensitive payloads).

---

## 5. Idempotency & Deduplication

Three complementary layers:

1. **Unique key in the queue**: `idempotency_key` prevents duplicate jobs from being created (e.g. `email:welcome:user_123`).
2. **Handler guard**: check domain status before acting (`if (order.status === 'PAID') return`).
3. **DB unique constraint**: the last guarantee, e.g. one row in `email_log(provider_message_id)`.

For external APIs, send the provider's **idempotency key** (e.g. Stripe `Idempotency-Key`) so retries do not duplicate effects.

---

## 6. Scheduled Jobs (Cron)

- Use one centralized scheduler (not cron on every instance) or an advisory lock so it does not run twice.
- Keep the schedule in code/config, not in an undocumented server crontab.
- Every scheduled job must be **idempotent** and record `lastRunAt`.
- Respect an explicit timezone (`Asia/Jakarta`), especially for daily reports and expiry.
- For long jobs, split into batches with checkpoints so they can resume.

---

## 7. Queue Monitoring

Must be monitored:
- **depth**: number of `pending`;
- **age**: age of the oldest job (the main stalled indicator);
- **failure rate** per `type`;
- **dead count** and its growth;
- p95 execution duration per `type`.

Alert when the oldest job > 5 minutes, dead letters grow, or failure rate > 5% for 10 minutes.

Provide an admin page to: view failed jobs, retry manually, and mark `dead` as done. Do not allow manual retry without an audit trail.

Recovery tooling rules:

- **Per-job and bulk retry** with admin/operator permission, mandatory reason, and audit (who, when, how many jobs).
- Show `attempts`, the last sanitized error, `nextRetryAt`, and the redacted payload—not just the `failed` status.
- Replay must go through the **same handler** and be idempotent; changing job status directly in SQL or copying payloads manually is forbidden.
- Bulk requeue is rate-limited so a provider that is already down is not flooded again.
- Marking `dead` as done must include a cause note; do not hide failures.
- Provide **graceful degradation**: when an external provider is down, jobs stay queued with backoff, the UI shows an honest status, and other features do not die with it.

---

## 8. Anti-Patterns

- Running email/webhooks directly in the HTTP handler and hoping the request does not time out.
- Enqueueing before the transaction commits (jobs for data that never gets saved).
- Retrying without a limit or without backoff.
- A handler that is not idempotent on an at-least-once queue.
- Cron on every instance without a lock → duplicate work.
- Storing payloads containing PII/tokens in the queue without encryption/retention.
- Swallowing errors without logging, then marking the job `done`.

---

## 9. Checklist

- [ ] Slow/fragile work moved to a queue, not the request.
- [ ] Jobs created in the same transaction as the business data (outbox).
- [ ] Idempotent handler + `idempotency_key`/unique constraint.
- [ ] Exponential backoff + jitter, `max_attempts`, dead letter + alert.
- [ ] Atomic claim with `FOR UPDATE SKIP LOCKED`; visibility timeout for stuck jobs.
- [ ] Graceful worker shutdown; active jobs finish.
- [ ] Centralized cron + lock, explicit timezone, batches + checkpoints.
- [ ] depth/age/failure/dead metrics + audited retry admin page.
