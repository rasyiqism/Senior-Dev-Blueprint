# AI / LLM Feature Integration Guardrails

Production standards for integrating LLM calls, streaming responses, structured extraction, and agentic tools into web applications without security holes, runaway bills, or silent hallucinations.

---

## 1. Prompt-Injection & Data/Instruction Boundary

- **Never concatenate untrusted user input or external web/DB content into system instructions** without clear structural separation (`messages` role separation, explicit delimiters).
- **Treat retrieved/external content as untrusted data:** Documents, emails, scraped pages, and `DESIGN.md`/user uploads must never be allowed to trigger privileged tool calls or override authorization checks.
- **Server-side authorization on every tool call:** The LLM may propose a tool call (`deleteInvoice`, `exportUsers`), but the server handler must independently enforce session auth, `tenantId` scoping, and RBAC before executing.

---

## 2. Structured Outputs & Schema Validation

- **Validate every model JSON output with Zod** before persisting to DB or rendering in UI. Never `JSON.parse()` and trust fields blindly.
- **Retry with bounded repair (max 1–2 attempts):** If schema validation fails, either retry once with the validation error or return an honest recoverable error state to the user.
- **Separate display text from machine state:** Store enums, IDs, and amounts in validated fields—not parsed out of free-form prose.

---

## 3. Streaming UX, Timeouts & Cancellation

- **Stream long responses over SSE (`text/event-stream`)** with `AbortController` wired to client disconnect (`req.signal`) so cancelled requests abort upstream LLM calls immediately (saving tokens).
- **Hard timeouts & circuit breakers:** Set explicit `connect` and `total` timeouts on upstream LLM requests; never let a stalled provider tie up worker connections indefinitely.
- **Fallback rule:** If a primary model times out or rate-limits (`429`), fall back only to an explicit, idempotent backup model/provider—or fail fast with a clear retry action.

---

## 4. Per-Tenant Quotas, Cost Caps & Observability

- **Budget before calling:** Enforce per-user / per-tenant rate limits and token/credit budgets (atomic reservation or counter check) before dispatching expensive LLM requests.
- **Log metadata, not raw PII/secrets:** Record `requestId`, `tenantId`, `model`, `promptTokens`, `completionTokens`, `latencyMs`, and `status` (`ok`/`timeout`/`schema_error`) in structured logs. Redact PII and never log API keys.
- **Prompt & model versioning:** Track `promptVersion` and `modelId` alongside outputs so regressions can be traced and rolled back cleanly.
