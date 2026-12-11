# Zero-Bug Engineering Lifecycle (0 to Production Playbook)

This document captures recurring failure patterns from 7 rounds of production audits so that a new project is **near bug-free from the first line**, instead of waiting for audit after audit at the end of the project.

---

## Why Bugs Repeat

Historically, most production bugs are not caused by small typos but by these seven structural patterns:
1. **Non-Atomic Mutation & Check-Then-Act Races**: Reading a counter/status first and then a separate `INSERT`/`UPDATE` causes double check-ins, coupons exceeding `max_uses`, upload quotas exceeded, and double tickets/balances when two requests arrive at once.
2. **SSRF Bypass & Fake Proxy Headers**: Validating a URL once and then calling plain `fetch()` can still be bypassed via an HTTP `302` redirect to `127.0.0.1` / `169.254.169.254`. Trusting `X-Forwarded-For` without checking the socket IP lets limiters and ad tracking be spoofed.
3. **Frontend Retries, Auth Storms & Sanitizer Bypass**: Auto-retrying `POST`, running token refresh separately in many views (logout race), or checking CSS/HTML before normalizing Unicode escapes (`\6a\61\76\61...`).
4. **Entitlement Re-Verification & Mutation Action Gaps**: Restricting drip content or VIP/expiry access only on `GET` endpoints but forgetting to re-check on `POST`/`PATCH` endpoints (`updateProgress`).
5. **Global Unique vs Multi-Tenant Composite Unique**: Putting a global `.unique()` on a promo code/slug column in a multi-tenant table causes tenant A to block tenant B from using the same code.
6. **Payment Webhooks & External Time Zones**: Comparing `string.length` on UTF-8 `timingSafeEqual`, using `.includes()` for credential verification, ignoring currency validation (`currency`) in the `PAID` webhook, or sending bank/VA expiry without an explicit time zone offset (`+07:00`).
7. **Config Drift & Tests That Mutate Readonly Getters**: Two env flag properties (e.g. `config.payment.sandbox` and `config.payment.doku.sandbox`) evolve separately with different fallback orders, or tests mutate a getter instead of `process.env`.

---

## 5-Stage Workflow (0 to a Near Bug-Free Finish)

### Stage 0: Scaffold, Contracts & Single Configuration
Before writing routes or UI components:
1. **Run the Scaffolder**: Start from `./scripts/init-project.sh` so the primitives `safeOutboundUrl.ts`, `verifyWebhookHmac.ts`, `sanitize.ts`, `apiClient.ts`, and `inMemoryCache.ts` are available from hour zero.
2. **One Env Resolver per Integration**: If two places read the sandbox mode/credentials (`payment.sandbox` and `payment.provider.sandbox`), call a single resolver function (`resolveProviderSandbox()`). Document the env precedence clearly and use the `parseStrictBool()` helper (never use `Boolean('false')`).
2b. **Env from the Manifest, Not the Example**: `config/env.manifest.json` is the contract; `.env.example` is generated from it. For every new key: change the manifest → `bun run env:fix` → fill the value in all environments → `bun run env:check`. Do not just update `.env.example` or leave dead keys (see [Env Single-Source & Sync Law](./env-config-sync.md)).
3. **Multi-Tenant Schema Without the Global Lock Trap**:
   - User/tenant-owned code columns must use a **composite unique index** `(UPPER(code), COALESCE(user_id, '__platform__'))`, not a global `.unique()`.
   - Every pagination/export/streaming query (`LIMIT/OFFSET` or cursor) must include a final deterministic tie-breaker such as `asc(table.id)`.

### Stage 1: Backend Vertical Slice (Concurrency & Authorization Built In)
Every time you add a new backend feature/module:
1. **Every Limited Mutation Must Be Atomic**:
   - Counter/quota/coupon: `UPDATE ... SET used = used + 1 WHERE id = $1 AND (max_uses IS NULL OR used < max_uses) RETURNING *`.
   - One-time-use statuses (ticket check-in, voucher claim): `UPDATE ... SET status = 'USED' WHERE id = $1 AND status IN ('ACTIVE', 'VALID') RETURNING *`.
   - Compound mutations: `db.transaction` + `.for('update')`, or `SELECT pg_advisory_xact_lock(hashtext($lockKey))` for upsert/quota/async event-subscriber operations so re-running an event does not issue duplicate items.
2. **Dynamic Re-Verification on Both GET and POST**:
   - Time-bounded VIP/subscription access must check `status = 'ACTIVE' AND end_at > NOW()` directly against the source of truth on both read AND write.
   - Schedule rules (`unlock_after_days`, closing-time limits, tenant ownership) must be re-validated in mutation handlers (`updateProgress`, `bookSession`, `checkIn`), not just hidden in the UI/`GET`.
3. **Storage & External Batches**: S3/R2 object list/delete operations must paginate (`NextContinuationToken`) with a safe maximum page limit (e.g. 50 pages) so they do not stop at the first 1,000 items.

### Stage 2: Security, Payments & External Integrations
1. **Outbound HTTP Must Use [`safeOutboundFetch`](../assets/safeOutboundUrl.ts)**:
   - Do not call `fetch(url)` directly after `isSafeOutboundUrl(url)` because a 3xx redirect can steer the request to a private IP.
   - Encoding credential parameters in a URL must use `encodeURIComponent(secret)`.
2. **Client IP Must Use [`resolveClientIp`](../assets/safeOutboundUrl.ts)**:
   - Never read `x-forwarded-for` or `cf-connecting-ip` directly from headers when the socket peer is a direct public IP. Only trust proxy headers when the socket IP comes from the reverse proxy's loopback/private network.
3. **Precise Webhooks & HMAC**:
   - Always use [`verifyWebhookHmac`](../assets/verifyWebhookHmac.ts) with `safeCompareStrings` (UTF-8 byte length) over the original `rawBody`.
   - Do not use `.includes()` to validate tokens, signatures, or `client_id` (exact equality `===` or `safeCompareStrings` is required).
   - On `PAID` status, always call [`verifySettledAmountAndCurrency`](../assets/verifyWebhookHmac.ts) (check amount AND currency) while `PENDING`/`EXPIRED` events are not blocked by changes to the optional amount format.
   - All Indonesian gateway expiry timestamps must include an explicit offset (e.g. `+07:00` WIB); using `.toISOString().replace('Z', '')` is forbidden.
4. **Message & Template Hygiene**:
   - Do not echo raw user messages/complaints into public auto-receipt emails (prevents your site from being used as a spam/phishing relay).
   - HTML-escape the entire body when failing over to email, cap external bot message lengths (Telegram caption `<= 1024`, text `<= 4096`), and always use the callback function `() => replacement` with `String.prototype.replace` so `$&` or `$$` character sequences in the input are not corrupted.
   - Revoke OAuth tokens (`refresh_token || access_token`) when a user disconnects a calendar/third-party account integration.

5. **Identity & Sessions Must Not Come from the Client**: `tenantId`/`role` must come from a validated session + membership, not the body/header. Opaque hashed sessions, `__Host-` cookies, default-deny permissions, and step-up auth for sensitive actions (see [Auth, RBAC & Session](./auth-rbac-session.md)).

### Stage 3: Frontend Slice (API Client, Sanitizer & Reactivity)
1. **One API Door ([`apiClient.ts`](../assets/apiClient.ts))**:
   - Limit 5xx retries to `GET`, `HEAD`, and `OPTIONS` only (non-idempotent methods like `POST` run exactly once).
   - Use a shared `tryRefresh()` mutex so 10 concurrent 401 requests hit `/api/auth/refresh` only once.
   - Use `buildHeaders()` across all components, including CSV export or file download buttons.
2. **One Sanitization Door ([`sanitize.ts`](../assets/sanitize.ts))**:
   - Use `sanitizeCss()` with `normalizeCssEscapes()` before checking URLs/CSS expressions.
   - Use `sanitizeHtml()` which provides a pure fallback without a DOM for Node/Bun tests.
   - For external `<iframe>`: validate the `https:` protocol and set a strict `sandbox` attribute.
   - Avoid inline `onclick="fn('...')"` strings in dynamic HTML; attach a `data-action` attribute + event delegation listener.
3. **Vue Reactivity & i18n**: Do not statically destructure reactive properties (`useI18n` / computed getter) outside the reactive context, and always clean up listeners/timers/observers in `onBeforeUnmount()`.
4. **UI Memory Before & After**: Read `docs/ui-manifest.json` before writing components; use or add existing variants. When done, register new components/pages (file, props, variants, state) in the same manifest and run `bun run ui:check` (see [UI Consistency & Memory Law](./ui-consistency-memory.md)).

### Stage 4: Pre-Flight Differential Audit & Anti-Regression Test Suite
Before considering a task/feature done, you must run the checklist + tests for these 6 mandatory scenarios (not just the happy path!):
- [ ] **Race Condition Test (`Promise.allSettled`)**: Fire 2–5 concurrent requests (ticket check-in, last coupon use, upload to the last quota slot, simultaneous ad click) and assert the maximum is exactly the quota/1 success.
- [ ] **Anti-SSRF & IP Spoofing Test**: Assert a 302 redirect to `127.0.0.1` is blocked by `safeOutboundFetch`, and a fake `X-Forwarded-For` header from a public socket is ignored by `resolveClientIp`.
- [ ] **Sanitization Bypass & XSS Test**: Test `sanitizeCss` with a CSS hex escape (`\6a\61\76\61\73\63\72\69\70\74:`) and `sanitizeHtml` in a runtime without `window`/`DOMParser`.
- [ ] **Expiry & Mutation Authorization Test**: Test mutation endpoints when VIP has expired or drip content is not yet unlocked.
- [ ] **Env Test Without Getter Mutation**: Save and restore `process.env` in `try/finally` without writing directly to the readonly getter object.
- [ ] **UI Memory Gate**: `bun run ui:check` passes; new components/pages are recorded in `docs/ui-manifest.json`; no new hex/arbitrary values.
- [ ] **Env Sync Gate**: `bun run env:check` passes; no orphan keys, duplicates, secrets in templates, or code references without definitions.
- [ ] **Full Quality Gate**: `bun run typecheck && bun test && bun run build` green with **0 errors** after the last edit.

---

## Supporting References

This playbook does not stand alone. When touching the following areas, read the companion document:

| Area | Document |
| :--- | :--- |
| Login, roles, sessions, tenants | [Auth, RBAC & Session](./auth-rbac-session.md) |
| New components/pages, UI consistency | [UI Consistency & Memory Law](./ui-consistency-memory.md) |
| Env drift, dead keys, leaked secrets | [Env Single-Source & Sync Law](./env-config-sync.md) |
| Unit/integration/E2E, flaky tests | [Testing Strategy](./testing-strategy.md) |
| Build, migration, release, rollback | [Deployment & CI/CD](./deployment-cicd.md) |
| Logs, metrics, health, alerts | [Observability & Incident Response](./observability.md) |
| Async jobs, cron, retries, idempotency | [Background Jobs & Queue](./background-jobs-queue.md) |
| Verification/receipt/OTP email | [Transactional Email](./transactional-email.md) |
