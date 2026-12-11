# Billing, Subscriptions & Invoicing Guardrails

Financial and state-machine invariants for SaaS subscriptions, one-time checkouts, proration, dunning, and refunds.

---

## 1. Money & Currency Invariants

- **Store amounts as minor-unit integers** (cents, rupiah, etc.) + ISO 4217 currency code (`USD`, `IDR`). Never use floating-point numbers for prices, taxes, discounts, or proration.
- **Server-authoritative pricing:** Never accept `amount`, `price`, or `discount` from the client body. Compute totals server-side from catalog/plan records inside an atomic transaction.
- **Explicit timezone for gateway expiries:** Format payment expiry timestamps with explicit offsets (e.g. `+07:00` WIB for Indonesian gateways) and store all DB timestamps in UTC (`timestamptz`).

---

## 2. Subscription State Machine (Monotonic Transitions)

Model subscription status explicitly and enforce valid transitions in a single service/transaction:

```text
trialing ──▶ active ──▶ past_due ──▶ grace ──▶ canceled
                ▲          │           │
                └──────────┴───────────┘ (payment recovered)
```

- **Monotonic webhook handling:** Payment webhooks may arrive duplicated or out of order. Verify the raw-body HMAC signature (`safeCompareStrings`), store `event_id` for idempotency, and **never** let an older event downgrade a newer or terminal state (`occurred_at` / monotonic check).
- **Verify `PAID` invariants:** Before granting entitlement on a `PAID` webhook, verify that `currency` and `settledAmount` match the expected invoice/order record.
- **Dynamic entitlement re-verification:** Re-check active subscription / entitlement status inside mutation endpoints (`POST`/`PATCH`)—do not trust stale client/JWT claims.

---

## 3. Grace Periods, Dunning & Cancellations

- **Grace period before hard lockout:** When a renewal fails (`past_due`), enter a defined grace window with clear UI banner + retry-payment CTA before revoking access.
- **Cancel at period end vs immediate:** Default user-initiated cancellations to `cancel_at_period_end = true` so paid time is honored; reserve immediate revocation for fraud/chargebacks/admin override (with audit log).
- **Idempotent checkout & refunds:** Require an `Idempotency-Key` on checkout creation and refund endpoints so double-clicks or network retries never double-charge or double-refund.

---

## 4. Audit Trail & Reconciliation

- **Immutable ledger / invoice log:** Record every charge, refund, proration adjustment, and manual admin credit with `actorId`, `reason`, `providerEventId`, and `createdAt`.
- **Scheduled reconciliation:** Run a periodic job to reconcile local `pending` invoices/subscriptions against the payment provider API in case a webhook was dropped.
