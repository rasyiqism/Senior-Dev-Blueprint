# Rasyiqi Architecture & Engineering Patterns

This document defines the architectural patterns, data flow conventions, and concurrency primitives established for high-traffic, production-grade SaaS systems.

---

## 1. Domain-Driven Modular Layout

Every backend and frontend codebase should be partitioned by **business domain**, not by technical artifact type:

```text
src/
├── client/                     # Vue 3 Frontend
│   ├── components/
│   │   ├── common/             # Reusable design primitives (AppIcon, Modal, Button)
│   │   └── <domain>/           # Domain-specific components (orders/, products/, checkout/)
│   ├── views/
│   │   └── <domain>/           # Routable view pages
│   ├── composables/            # Shared reactive composables (useCurrency, useToast)
│   └── locales/                # Modular i18n dictionaries partitioned by domain
│
└── server/                     # Backend API & Worker Engine
    ├── core/                   # Platform infrastructure (Zero business logic)
    │   ├── db/                 # Drizzle connection, schema definitions, migrations
    │   ├── cache/              # SingleFlight SWR in-memory and Redis caches
    │   ├── security/           # Anti-SSRF, rate limiting, auth token verifiers
    │   └── utils/              # Crypto, formatters, HTTP wrappers
    │
    └── modules/                # Business Domains (Self-contained)
        ├── auth/               # Identity, sessions, passkeys
        ├── products/           # Catalog, digital vault, physical inventory
        ├── orders/             # Order state machine, checkout, invoicing
        ├── payment/            # Gateway adapters (DOKU, Midtrans, Tripay)
        ├── hub/                # Customer portal, LMS, bookings, VIP
        └── admin/              # Superadmin analytics, finance, moderation
```

Each module under `src/server/modules/<domain>/` contains:
- `routes.ts`: HTTP route definitions with schema validation.
- `service.ts`: Business logic and orchestration.
- `types.ts`: DTO interfaces and request/response contracts.

---

## 2. Atomic Database Transactions

Financial settlements, balance deductions, stock updates, and order state transitions **must never be executed as separate loose SQL statements**. They must always be wrapped in ACID transactions:

```typescript
// Pattern: Atomic Transaction with Drizzle ORM
export async function completeOrderSettlement(orderId: string, merchantId: string, grossAmount: number) {
  return await db.transaction(async (tx) => {
    // 1. Lock and update order status
    const [order] = await tx
      .update(orders)
      .set({ status: 'PAID', paid_at: new Date() })
      .where(and(eq(orders.id, orderId), eq(orders.status, 'PENDING')))
      .returning();

    if (!order) {
      throw new Error('Order not found or already processed');
    }

    // 2. Compute platform fee and net payout
    const platformFee = Math.round(grossAmount * 0.02);
    const netPayout = grossAmount - platformFee;

    // 3. Atomically increment merchant balance
    await tx
      .update(merchantWallets)
      .set({
        balance: sql`${merchantWallets.balance} + ${netPayout}`,
        updated_at: new Date()
      })
      .where(eq(merchantWallets.userId, merchantId));

    // 4. Log immutable ledger entry
    await tx.insert(ledgerEntries).values({
      orderId,
      merchantId,
      grossAmount,
      platformFee,
      netAmount: netPayout,
      type: 'ORDER_SETTLEMENT'
    });

    return order;
  });
}
```

---

## 3. High-Concurrency SingleFlight SWR Caching

To prevent **thundering herd** problems when hundreds of concurrent requests request the same expensive report, API call, or database query:

1. **SingleFlight Mutex**: If request $A$ is computing a cache miss, requests $B, C, D$ join request $A$'s Promise instead of dispatching new backend queries.
2. **Stale-While-Revalidate (SWR)**: Serve existing cached data immediately while refreshing the cache in the background if the stale window is reached.

```typescript
import { inMemoryCache } from './core/cache/inMemoryCache.js';

export async function getStoreAnalytics(storeId: string) {
  const cacheKey = `analytics:store:${storeId}`;

  return await inMemoryCache.getOrCompute(
    cacheKey,
    async () => {
      // Expensive aggregated database queries
      return await computeHeavyStoreMetrics(storeId);
    },
    {
      ttlMs: 60_000,              // Fresh for 60 seconds
      staleWhileRevalidate: true,  // Serve stale while computing in background
      maxAgeMs: 300_000            // Stale allowed up to 5 minutes
    }
  );
}
```

See [inMemoryCache.ts](../assets/inMemoryCache.ts) for the reference implementation.

---

## 4. Idempotent Webhook Pipeline

External webhook providers (e.g., payment gateways, shipping couriers, third-party messaging) frequently retry delivery. All webhook handlers must follow this 4-step pipeline:

```mermaid
sequenceDiagram
    autonumber
    actor Gateway as Payment Gateway / Webhook
    participant Handler as Webhook Handler
    participant Vault as Idempotency Store
    participant Service as Business Domain

    Gateway->>Handler: POST /api/webhooks (Raw Body + Signature)
    Handler->>Handler: Step 1: Verify HMAC Signature against Raw Body
    alt Invalid Signature
        Handler-->>Gateway: 401 Unauthorized (Drop immediately)
    end
    Handler->>Vault: Step 2: Check & Reserve Webhook ID (atomic SET NX)
    alt Already Processed
        Handler-->>Gateway: 200 OK (Acknowledge Duplicate)
    end
    Handler->>Service: Step 3: Execute Business Logic within Transaction
    Handler->>Vault: Step 4: Mark Webhook as Completed
    Handler-->>Gateway: 200 OK (Success)
```

### Golden Rules:
1. **Raw Body Only**: HMAC verification must always use the raw unparsed request body string (never `JSON.stringify(req.body)`, which alters key order and spacing).
2. **Immediate 200 on Duplicate**: If an idempotency key exists and was already resolved, return `200 OK` immediately so the external service stops retrying.
3. **Out-of-Order & Terminal State**: Events can arrive late or ahead of other events. Store `event_id`, `occurred_at`, and the provider sequence; apply them through a monotonic state machine. An older event **must not** overwrite a newer state or demote a terminal status; record it as an audit entry. Terminal status only moves through explicit business rules.
4. **Reconciliation, Not Blind Trust**: Webhooks are notifications, not the single source of truth. Provide a periodic reconciliation job with the provider for missing/late events, and do not mark something complete just because one event was received.

---

## 5. Clean Engineering Standards (Code Quality & Modularity Law)

The code principles at Rasyiqi: **Clean, modular, no fake data in the UI, no barrel files, no circular dependencies, and no giant files.**

### A. Anti-Hardcoded Demo Data $\to$ Seed-First Philosophy
- ❌ **FORBIDDEN**: Placing hardcoded dummy / mock data arrays directly inside Vue components, composables, or API controllers:
  ```typescript
  // ❌ FORBIDDEN: Fake dummy data polluting the component
  const mockProducts = [
    { id: '1', name: 'Product A', price: 100000 },
    { id: '2', name: 'Product B', price: 200000 }
  ];
  ```
- ❌ **ALSO FORBIDDEN**: demo fallbacks when data is empty (`items.length ? items : DEMO`), fabricated statistics/testimonials/logos, and inline fixtures as a substitute for the DB in integration/E2E tests.
- ✅ **REQUIRED STANDARD**:
  - Provide a database seed script that is **deterministic**, **idempotent**, **environment-gated**, and transactional (`bun run db:seed` in `src/server/db/seed.ts`). Starter: [`seed-starter.ts`](../assets/seed-starter.ts).
  - UI components must consume real data from a verified API or fully typed reactive state, and must have real empty/loading/error states.
  - Legal details, `seeds/` structure, production guards, and violation-pattern audits: [Seed-First Data Law](./seed-first-law.md).

### B. Anti-God Files & One-Pass Modularity
- ❌ **FORBIDDEN**: Writing one giant monolithic file (500–1,000 lines) that mixes template, state management, form validation, and routing, then promising "we'll split it later".
- ✅ **REQUIRED STANDARD**:
  - **Write in final form from the start**: create the file map before typing. One file, one role.
  - Line limits (enforced by `structure:check`): component 250, view 300, composable 200, route 150, module/core 300, util 200, default 400. Tests are exempt.
  - **Split UI Components**: summary cards, dialogs, table rows, and editor forms into focused sub-components under `components/<domain>/`.
  - **Split Logic into Composables**: state, fetch, cache, and calculations into `composables/useX.ts`.
  - **Server Layer Separation**: `routes.ts` (validation + call service) → `service.ts` (business rules + transactions) → `repository.ts` (tenant-scoped queries) → `schema.ts` (DB tables). Do not put SQL in routes.
  - **Utils by category**: `utils/currency.ts`, `date.ts`, `string.ts`. Do not make `utils.ts` a dumping ground for 30 functions.
  - Full law, folder blueprint, and checker: [Codebase Structure & Modularity Law](./codebase-structure-modularity.md). Folder structure follows [§5G](#g-precise-folder-structure-the-1-file-rule--sibling-grouping-law).
- ❌ **ALSO FORBIDDEN**: barrel files (`index.ts` re-exports), circular dependencies, deep imports into another module's internals, `client` importing `server` (or vice versa), and `shared` importing both.

### C. DRY (Don't Repeat Yourself) & Pure Utility Functions
- ❌ **FORBIDDEN**: Copy-pasting calculation formulas (tax, commission, coupon discount, rupiah format, date formatting) in 5 different places, or rewriting the same type/schema on client and server.
- ✅ **REQUIRED STANDARD**:
  - **DRY for knowledge**: business rules, formats, constants, or types that are **the same** and appear in 2 places → extract now into a shared pure function/constant/schema and add tests.
  - **Rule of Three for shape**: two functions that happen to look structurally similar but represent different concepts → wait for a third use before abstracting (avoid premature abstraction).
  - Types are derived from a single validation schema (`z.infer`), not rewritten interfaces.
  - Every util must have a unit test; a util without a test is considered unfinished.
  - Details: [Codebase Structure & Modularity Law](./codebase-structure-modularity.md) §6.

### D. Anti-Barrel Files: Direct & Explicit Imports Only
- ❌ **STRICTLY FORBIDDEN**: Using *barrel files* (an `index.ts` file that only contains a series of `export * from './...'`):
  ```typescript
  // ❌ FORBIDDEN: Re-export barrel file that slows the bundler and breaks tree-shaking
  // src/utils/index.ts
  export * from './currency';
  export * from './dates';
  export * from './strings';
  export * from './math';
  ```
- **Why Are Barrel Files Banned?**
  1. **Broken Tree-Shaking**: When importing one small helper, Vite/Rollup is forced to load the entire module inside that folder.
  2. **Root Cause of Circular Dependencies**: Module A imports from the barrel, the barrel imports B, and B imports module A back.
  3. **Blurs Module Origin**: Developers cannot transparently see which file actually provides the function.
- ✅ **REQUIRED STANDARD: Explicit & Direct Imports**:
  ```typescript
  // ✅ CORRECT: Import directly from the target source file
  import { formatRupiah } from '@/client/utils/currency.js';
  import { calculateDiscount } from '@/server/modules/coupons/calculator.js';
  ```

### E. Zero Circular Dependencies (Unidirectional Architecture)
- ❌ **FORBIDDEN**: Circular dependencies where File A imports File B, and File B directly or indirectly imports File A back. This causes `undefined` runtime errors, *Temporal Dead Zone (TDZ)* crashes, and bundler compilation failures.
- ✅ **REQUIRED STANDARD**:
  - The architecture must have a **one-way dependency flow (*unidirectional acyclic graph*)**:
    $$\text{Schemas / Types} \longrightarrow \text{Core / Utils} \longrightarrow \text{Services} \longrightarrow \text{Routes / Controllers} \longrightarrow \text{Client Views}$$
  - Lower layers **must never** import from upper layers (e.g. a database schema must not import a route controller).

### F. No Foreign Keys in Database (Application-Level Referential Integrity)
> **Full law, reasons, replacement patterns, migrations, and checker:** see §F below (complete rules + replacement patterns). Gate: `bun run db:check` / [`db-schema-check.ts`](../assets/db-schema-check.ts).
- ❌ **FORBIDDEN**: Using *database-level foreign key constraints* (`.references()`, `FOREIGN KEY ... REFERENCES`):
  ```typescript
  // ❌ FORBIDDEN: Database constraint that triggers lock contention & makes sharding harder
  export const orders = pgTable('orders', {
    userId: text('user_id').notNull().references(() => users.id), // AVOID!
  });
  ```
- **Why Are Database Foreign Keys Rejected?**
  1. **Lock Contention & Deadlocks**: Every INSERT/UPDATE/DELETE on the orders table forces the database to lock rows in the users table for validation, becoming a severe *bottleneck* under *high-concurrency traffic*.
  2. **Harder Scalability & Sharding**: DB constraints do not work when the database is horizontally sharded (e.g. via Vitess / Citus / PlanetScale) or when tables are split into separate microservices.
  3. **Slow & Rigid Migrations**: Changing the schema of a table with foreign keys requires long *table locks* and often fails during zero-downtime migration.
  4. **Cascade Delete Disaster**: `ON DELETE CASCADE` at the DB level carries a high risk of accidentally deleting thousands of important financial transaction/invoice records.
- ✅ **REQUIRED STANDARD: Integrity at the Application Layer**:
  - Relation columns are defined as plain typed columns (e.g. `userId: text('user_id').notNull()`) and **given an explicit index** for join/filter query performance:
    ```typescript
    // ✅ RASYIQI STANDARD: Plain column + explicit index
    export const orders = pgTable('orders', {
      id: text('id').primaryKey().default(sql`gen_random_uuid()`),
      userId: text('user_id').notNull(),
      totalAmount: integer('total_amount').notNull(),
    }, (table) => [
      index('orders_user_id_idx').on(table.userId)
    ]);
    ```
  - Relation existence validation and audit trails are managed entirely inside application services with atomic transactions (`db.transaction`).
  - Use **Soft Delete** (`deletedAt: timestamp('deleted_at')`), not physical *hard delete*.

### G. Precise Folder Structure: The 1-File Rule & Sibling Grouping Law
The folder structure must be clean, orderly, and have a strong functional reason:
1. **The 1-File Rule (Anti-Single-Child Folder)**:
   - If a folder contains **only 1 single file**, then **it is FORBIDDEN to create a dedicated folder for that file!**
   - ❌ *FORBIDDEN*: `components/modal/BaseModal.vue` where the `modal/` folder has no other files at all.
   - ✅ *CORRECT*: Store it directly at its parent level: `components/BaseModal.vue`.
   - A single-file folder only adds unnecessary path depth and slows file lookup (*unnecessary nested traversal*).
2. **The Sibling Grouping Law (>2 Sibling Files)**:
   - If a directory contains 3 or more files, and 2 or more of them have a very tight functional relationship (**sibling files / domain siblings**), then **you MUST create a dedicated subfolder for those sibling files**:
     - *Example*: In the `components/common/` folder there are 4 files: `ProductCard.vue`, `OrderSummaryCard.vue`, `OrderPaymentStatus.vue`, `OrderReceiptModal.vue`.
     - The three `Order*` files are "siblings of one domain". So they **must be foldered**:
       `components/orders/OrderSummaryCard.vue`  
       `components/orders/OrderPaymentStatus.vue`  
       `components/orders/OrderReceiptModal.vue`  
       Meanwhile `ProductCard.vue` stays in its parent or moves to `components/products/` if it has other product siblings.
   - **Final Result**: Project directories become highly organized, not excessively nested (*no useless single-file folders*), and not scattered messily (*no flat dump of 50 unrelated files*).

### H. Proactive Refactoring, File Relocation & Import Healing
As the project keeps growing and getting bigger, the code structure **is forbidden from being left static or rotting (*code rot*)**:
- **Right & Duty to Refactor**: Developers and AI agents have full latitude and a proactive duty to rename files so their names are more precise, and to move files to a more appropriate domain folder to keep the structure tidy.
- **Import Healing Must Be Complete**: Every file move or rename **must immediately be followed by fixing all *import paths* throughout the affected consumer files**. Never leave *broken imports*.
- **Obey The 1-File Rule & Sibling Grouping Law**: When a new file is added to a directory and triggers the Sibling Grouping Law condition (>2 sibling files), immediately tidy those siblings into a dedicated domain subfolder.

### I. Ruthless Dead Code Elimination (Clean Up Dead Code & Stale Files)
- ❌ **FORBIDDEN**: Hoarding experimental files, old backup files (`Component.old.vue`, `service_backup.ts`, `temp.js`), or assets that no longer have an active reference in the code.
- ❌ **FORBIDDEN**: Leaving helper functions that are no longer called (*unused utilities*), stale dead API routes, or exports that are never imported (*orphan exports*).
- ✅ **REQUIRED STANDARD**:
  - **Ruthless Pruning**: Delete files and functions that are no longer used. Old code is always safely recorded in Git history—there is no reason to keep it as garbage in the active repository.
  - **Pass Typecheck & Linter**: Dead code cleanup must guarantee `tsc --noEmit` and `bun run lint` stay clean (0 errors).

### J. Code Comments Must Be Up-to-Date, Meaningful, & Non-Confusing (Comment Hygiene)
Stale or wrong code comments are far more dangerous than no comment because they mislead developers and AI agents:
- ❌ **FORBIDDEN Stale / Out-of-Sync Comments (*Comment Drift*)**:
  - Do not leave comments that explain old logic that has already been changed or deleted.
  - Every time the logic flow is refactored, **related comments MUST be updated immediately**. If the code is already clear and the comment no longer carries new information, **delete that comment without hesitation**.
- ❌ **FORBIDDEN Confusing / Ambiguous Comments**:
  - Do not use contradictory comments (e.g. the comment says *"returns null on failure"*, but the code actually throws an `Error`).
  - Do not use comments that only repeat what is already obvious from the function name (*Captain Obvious comments*: `// fetch data` above `await fetchData()`).
  - Do not use excessive decorative banners (`// ====================`, `// -------- STEP 1 --------`).
- ✅ **REQUIRED STANDARD: Explain "WHY", Not "WHAT"**:
  - High-value comments explain **business intent**, *security invariants*, concurrency/performance considerations, or workarounds for platform/protocol traps that are not obvious from variable names alone.
  - Concise, honest, to-the-point format, written in the voice of a plain-spoken human engineer (maximum 1–2 lines, no rambling stories).

---

## 6. Integrative Thinking (Integrative Systems Engineering)

Software engineering at Rasyiqi **is never done in a vacuum or an isolated silo (*never in isolation*)**. Every module, schema, table, or UI component is a *node* in an ecosystem that is integrated harmoniously from upstream to downstream:

```mermaid
graph TD
    UI["🎨 Frontend & UX<br/>(Vue 3, Tokens, Full-Edge / Hairline)"] --> Contracts["📐 Type Contracts & Validation<br/>(Zod, DTOs, i18n Strings)"]
    Contracts --> Security["🛡️ Security & Tenant Guard<br/>(Anti-IDOR, Anti-SSRF, Privilege Isolation)"]
    Security --> Engine["⚡ Service & Business Logic<br/>(Transactions, Idempotency)"]
    Engine --> Cache["🚀 Caching & Invalidation<br/>(SingleFlight SWR, Stale Window)"]
    Engine --> DB["🗄️ Database Storage<br/>(Drizzle, Plain Indexed Cols, Zero-FK)"]
```

### Integrative Thinking Checklist:
1. **End-to-End Data Lineage**: When building a form or button in the UI, think the flow through to the end: TypeScript payload type $\to$ Zod validation $\to$ backend service $\to$ atomic database transaction $\to$ structured response $\to$ toast feedback in the UI.
2. **Security & Tenant Isolation Harmony**: Every new endpoint or query must automatically inherit the tenant context (`storeId`/`userId`) from the server-verified session. Do not create an endpoint that forgets to check the data owner's access rights.
3. **Cache & State Synchronization**: When data is mutated, explicitly decide how the cache reacts: is the SingleFlight SWR cache invalidated immediately, updated optimistically, or revalidated in the background? Never let the UI show stale data after a successful mutation.
4. **Design System & Multi-Device Parity**: Do new components obey the Tailwind v4 token system? Is the layout full-edge and compact on mobile, with crisp hairline borders on desktop?
5. **Localization (i18n) & Error Mapping**: Every interface text must be registered in the relevant domain i18n module via `bun run i18n:add`. Backend errors must be mapped into solutive UI messages without leaking internal server details.
6. **Resource Lifecycle & Memory Hygiene**: Is there an interval timer, observer, event listener, or WebSocket connection opened? If so, it **must** be guaranteed cleaned up in `onBeforeUnmount()` or when the connection drops.

---

## 7. Anti-Premature: Anti-Premature Abstraction & Anti-Half-Baked Features

The firm Rasyiqi principle: **"Features must not be premature, and abstractions must not outrun reality."**

### A. Anti-Premature Abstraction (YAGNI Rooted Precisely)
- ❌ **FORBIDDEN**: Building complex, convoluted abstraction layers for speculative future needs that may not exist (e.g. *generic universal repository factory*, *dynamic plugin microkernel*, or *multi-level inheritance adapters* for a database that is just one).
- ❌ **FORBIDDEN Over-Engineering**: Do not make code obscure just to look "sophisticated" in the eyes of theoretical architects.
- ✅ **REQUIRED STANDARD**:
  - Build solutions that are **concrete, modular (<300 lines), type-safe, and easy to read**.
  - Apply the **Rule of Three**: A new abstraction is created when a logic or pattern has genuinely repeated in 3 different places in the real system.
  - Write code that is easy to delete/refactor, not rigid code wrapped in thick abstractions.

### B. Anti-Premature Shipping (Anti-Half-Baked Features)
Do not consider a feature "done" just because its path (*happy path*) works on the developer's machine. A feature is declared mature if and only if its entire quality chain is complete:

1. ❌ **No Placeholders / Dead Affordances**:
   - Do not use buttons labeled *"Coming Soon"*, *"Under Construction"*, or empty pop-up modals with no real functionality.
   - If a feature is not ready to use, **do not show its button in the user interface!**
2. ❌ **No Forms Without Validation & Safety State**:
   - Every form must have type validation, a loading indicator (`isSubmitting`), a *double-submit guard*, and clear per-field error handling.
3. ❌ **No UI Without Real-Condition (Edge Case) Handling**:
   - Must have:
     - **Dignified Empty State**: a clear view when data is still 0 items (complete with a create action).
     - **Aspect-Ratio Skeleton Loader**: prevents layout shift (CLS = 0) while data is loading.
     - **Text Overflow Protection**: long text must not break the layout (`truncate`, `line-clamp`, or `break-all`).
     - **Error State & Retry**: if the network connection fails, provide a retry button.
4. ❌ **No Mutations Without Transactions & Idempotency**:
   - Every important data mutation (finance, stock, order status) must be wrapped in an atomic transaction (`db.transaction`) and protected by an idempotency key against duplicate requests.
5. ❌ **No Shipping Code Without Quality Tests**:
   - A feature may only be merged if it passes `bun run typecheck` (`tsc --noEmit` 0 errors), passes `bun run lint` (0 warnings), and its related unit tests pass.

---

## 8. Proportional Fallback Principle: When a Second Layer vs Just Fallback to Error Info in the UI

Many systems suffer *over-engineering* because they force a *multi-tier fallback* chain onto every workflow (e.g. Gateway A fails $\to$ silently try Gateway B $\to$ try Gateway C; or cloud storage fails $\to$ fall back to local disk). This pattern often creates hidden complexity, triggers high latency (users wait for accumulated timeouts), risks *double charging*, and masks the root cause.

The firm Rasyiqi principle: **"Not everything needs a fallback to a second layer. Often, the most correct, transparent, and healthy choice is to *fail fast* and fall back to honest & solutive error information in the UI."**

### A. When Is Fallback to Error Info in the UI ENOUGH? (Primary & Transparent Choice)
1. **Business & User Input Validation**:
   - If a discount coupon is expired, a product is out of stock, a file format is unsupported, or the balance is insufficient: **do not build an automatic fallback that second-guesses**.
   - Just stop the process and show a clear error message in the interface (e.g. *"Coupon SUMMER50 has expired"*).
2. **Payment Failure & Bank Decline**:
   - If a credit card is declined or the VA limit is exhausted, **do NOT silently redirect to another payment method without user consent**.
   - Show the error message directly in the UI (e.g. *"Payment declined by the card issuer. Please use another card or the QRIS method"*) and let the user consciously choose the next step.
3. **Quota Limit / Rate Limit / Access Denied**:
   - If the user reaches the plan quota limit or the session token expires, take them straight to a dignified warning UI with an upgrade / re-login button.
4. **Advantages of the Fail-Fast & UI Error Approach**:
   - **Eliminates *Silent Failures***: problems are not swept under the rug.
   - **Zero Latency Compounding**: users are not left waiting 10–15 seconds just so the system can try 3 backup providers before ultimately failing anyway.
   - **Respect User Intelligence**: users are given accurate information and hold full control over their decisions.

### B. When DOES It Genuinely NEED a Fallback to a Second Layer? (Only for Critical Infrastructure)
A fallback to a second layer may ONLY be implemented if it meets these 3 strict criteria:
1. **Failure Purely at the Third-Party Infrastructure Level** (e.g. the primary transactional email provider experiences a *502 Bad Gateway* / *network timeout*), NOT because of user data errors.
2. **The Operation Is Idempotent or Read-Only** (safe to retry on a secondary provider without risking duplicating financial charges or mutation transactions).
3. **Carries Fatal Impact If Stopped** (e.g. sending OTP emails / emergency password reset links; if provider A is down, automatically fall back to a secondary relay so the user is not locked out of their account).

### Decision Matrix:
| Scenario | Correct Action | Engineering Rationale |
| :--- | :--- | :--- |
| Payment declined by bank/gateway | **Fallback to Error Info in the UI** | Prevents financial double-charge, transparent to the buyer |
| Discount coupon expired / wrong | **Fallback to Error Info in the UI** | Users have the right to know the coupon is no longer valid |
| Uploaded file exceeds size limit | **Fallback to Error Info in the UI** | Tell the user to compress the image |
| Failed to send emergency OTP email (502 Timeout) | **Fallback to Layer 2 (Secondary Relay)** | Critical infrastructure; the user cannot log in if OTP fails |
| Database Read Timeout on a Report Query | **Fallback to Read Replica (Layer 2)** | Safe (read-only); maintains analytics availability |

---

## 9. Concurrency Safety, Multi-Tenant Constraints & Determinism Laws

Recurring lessons from production that must be applied in the architecture from the start (see also [Zero-Bug Lifecycle](./zero-bug-lifecycle.md)):

1. **Anti Check-Then-Act Race**:
   - Do not use `SELECT ...` then `UPDATE` / `INSERT` patterns without locks for quota, tickets, check-in, coupons, or balance.
   - Must use one of three primitives:
     - **Atomic Conditional Update**: `UPDATE ... SET used_count = used_count + 1 WHERE max_uses IS NULL OR used_count < max_uses RETURNING *`
     - **Row Lock**: `SELECT ... FOR UPDATE` (`tx.select().from(t).where(...).for('update')`)
     - **Transaction Advisory Lock**: `await tx.execute(sql\`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))\`)` (must be used for asynchronous event subscribers & upload quota guards).
2. **Multi-Tenant Composite Uniqueness**: Do not use `.unique()` globally on a seller's promo code/slug. Must use a composite unique expression index `(UPPER(code), COALESCE(user_id, '__platform__'))` so different tenants are free to use the same code.
3. **Deterministic Pagination / CSV Streams**: Every `ORDER BY` query for CSV export or pagination must be closed with a unique tie-breaker (`asc(table.id)`) so rows with the same timestamp do not jump around or duplicate.
4. **Paginated Cloud Storage Cleanup**: S3/R2 object list/delete operations must loop the `NextContinuationToken` (with a safe limit, e.g. 50 pages) so buckets with >1,000 objects are fully cleaned.
5. **Single Source of Truth Config & Non-Mutating Env Tests**: All flags such as `sandbox` or env booleans must call **one shared resolver helper** (using `parseStrictBool`, never `Boolean('false')`), and unit tests must manipulate `process.env` inside `try/finally` without writing directly to readonly config getters.
6. **Time & Money Determinism**: Store time as **UTC** `timestamptz` and convert only at the edge/UI; day/report boundaries use the user/tenant IANA timezone (test DST). Store money as the smallest unit integer or `Decimal`; floats are forbidden for price/tax/discount, and the rounding policy must be single.

---

## 10. API Contract & Reliability Law

An API is a public contract, not a place to expose the shape of database tables.

### A. Contract-first & validation at the entry point

- Every input (body, query, params, header, webhook payload) is validated **once at the system boundary** with a schema (Zod) before touching the service.
- Input DTOs are restricted to allowed fields (*allowlist*). Do not spread `...body` into the service/repository — that is the door to mass assignment (`role`, `isAdmin`, `price`, `status`).
- Authoritative fields (`userId`, `tenantId`, `role`, `price`, `total`) are **never** taken from the client payload; take them from the session/DB and recompute on the server.
- Success and error responses use a uniform and stable shape:

```ts
type Ok<T> = { ok: true; data: T; meta?: { page?: string; total?: number } }
type Err = {
  ok: false
  error: { code: string; message: string; fields?: Record<string, string>; requestId: string }
}
```

- Honest HTTP statuses: `400` validation, `401` not logged in, `403` authenticated but not authorized, `404` not found **or** owned by another tenant (do not leak existence), `409` conflict/idempotency, `422` business rules, `429` rate limit, `500` only for unexpected failures.
- Public errors do not contain stack traces, SQL, internal names, or raw provider messages. Full details only in the log with `requestId`.
- A successful mutation `POST` returns the representation of the changed resource, not `{ success: true }` without data.

### B. Backward compatibility

- Additive changes first: add optional fields, do not delete/rename/change the type of fields already used by clients.
- Do not change the meaning of the same field (e.g. `price` from rupiah to cents); create a new field + migrate clients.
- Replaced legacy endpoints get a deprecation period: documentation, usage header/telemetry, then removal after zero usage.
- Breaking changes need a version (`/v2` or `apiVersion`) and a migration window, not a surprise deploy.
- Contract is tested: integration tests ensure response shape, status codes, and required fields do not change accidentally.

### C. Idempotency & concurrency

- Risky mutation endpoints (payments, order creation, refunds, invoice resends) accept an `Idempotency-Key` from the client.
- Store the key together with the **request + response fingerprint** in a table/database with unique scope `(tenant_id, key)`; a repeat request with the same key returns the first response instead of executing again.
- Keys expire (e.g. 24 hours) and are cleaned by a job; a different key with a different payload = `409`, not silently processed.
- Prevent check-then-act with the primitives in §9: conditional update, `FOR UPDATE`, or advisory lock. Do not rely on `if (stock > 0)` in the application.
- Internal retries (queue/webhook) must be idempotent in the handler, not only at the HTTP layer.

### D. Timeout, retry, and side-effect isolation

- Every outbound call (payment, email, storage, third-party API) has an **explicit timeout**; the default without a timeout is a bug.
- Retry only for transient failures (timeout, 5xx, 429) with **exponential backoff + jitter**, a max attempt count, and not for permanent 4xx.
- Use a circuit breaker / fail-fast when a provider keeps failing; do not hold user requests waiting for a provider that is down.
- Separate layers: route/handler (transport + validation) → service (business rules + transactions) → repository (query). Routes are forbidden from containing SQL; services are forbidden from knowing HTTP.
- Slow effects (email, PDF, outgoing webhook, sync) are taken out of the request: write to the outbox/queue **in the same transaction** as the business data, then a worker processes it. Do not enqueue before commit.
- Queue handlers assume **at-least-once**: idempotent, have a dead-letter, and do not swallow errors so messages are lost.

---

## 11. Query & Index Discipline

### A. N+1 and query shape

- Do not query inside a loop (`for (order of orders) await db.select(...)`). Use joins, `inArray`, batch loaders, or relation preloads.
- Fetch only the columns used (`select({ id, name })`), not `SELECT *` for large responses.
- Count queries per request for hot endpoints; a normal list endpoint is 1–3 queries, not number of rows + 2.
- Pagination is **mandatory** for every list/export: cursor + maximum limit (e.g. 100), a unique tie-breaker (§9.3), and explicit `hasNext`. Do not return the entire table.
- Heavy aggregations (dashboard/statistics) run as aggregate queries or scheduled jobs, not computed in the application from thousands of rows.

### B. Transactions

- Interdependent multi-table changes are wrapped in one transaction; a mid-way failure = full rollback.
- Do not make network calls (email, HTTP, storage) **inside** a database transaction; transactions must be short.
- Set the isolation level consciously; use row locks/advisory locks for competing read-modify-write (§9).
- Idempotency of money/stock mutations is verified in the same transaction as the status write.

### C. Index based on real query patterns

- Indexes are created from queries that are actually executed, not from "columns that are often filtered" without evidence.
- For multi-tenant, a composite index usually starts with `tenant_id` then the filter/sort columns: `(tenant_id, status, created_at)`.
- Composite unique indexes for per-tenant rules; do not use a global unique on tenant-owned data (§9.2).
- Check `EXPLAIN (ANALYZE, BUFFERS)` for slow queries; an unused index adds write cost — remove it.
- Timestamp-based pagination must have an index that matches the `ORDER BY` + tie-breaker.
- Large index migrations are created `CONCURRENTLY` (outside a transaction) and monitored; avoid production table locks.

### D. Safe migrations

- Follow expand → migrate → contract in [Deployment & CI/CD](./deployment-cicd.md) §4: nullable column first, batch backfill, new constraint after the data is clean.
- Migrations are forward-only, idempotent, and do not drop columns still used by the previous code version.
- Every migration has a tested rollback/restore plan before it runs in production.

---

## 12. Data Lifecycle: Backfill, Soft Delete & Orphan Cleanup

A design that only works for an empty database is a half-finished design. Production data already exists before your change.

### A. Migrating & backfilling old data

- Safe order: **add a nullable column → deploy code that reads both → batch backfill → verify → make required/add constraint**.
- Backfill must be **idempotent**, run per batch (e.g. 500–1,000 rows), be resumable, and not hold long locks.
- Transition code reads the new value, falls back to the old value when empty; do not assume the backfill is done before it is verified.
- Verify with count queries: total rows vs filled vs invalid; record the result in the release notes.
- New validation rules must not immediately reject old data; clean/normalize first, then enable the constraint.
- Heavy backfills run as jobs with progress, timeout, and alerts—not inside the deploy request.

### B. Soft delete vs hard delete

- Default for business data: **soft delete** (`deletedAt`), so an accidental delete can be recovered and the audit stays intact.
- All list/detail queries must filter `deletedAt IS NULL`; do not rely on a filter in the UI.
- Unique indexes use a partial index (`WHERE deleted_at IS NULL`) so a new record does not collide with one already deleted.
- Hard delete only for privacy/legal obligations or temporary data, with an explicit flow, approval, and runbook.
- Restore must be possible and tested; state who is authorized and how long the grace period is.

### C. Orphan cleanup without foreign keys

Because integrity is maintained at the application layer ([§5.F](#f-no-foreign-keys-in-database-application-level-referential-integrity)), deleting a parent must have an explicit list of descendants:

| Parent deleted | Must be cleaned |
| :--- | :--- |
| User/tenant | Sessions, API tokens, invitations, profile, preferences, required audit records |
| Order/invoice | Items, payments, refunds, PDF files, email jobs, outgoing webhooks |
| File/asset | Storage objects, image variants, signed URLs, references in other tables |
| Integration | Webhook subscriptions, secrets, delivery history, retry jobs |

- Cleanup runs **idempotently** and is logged (row/file counts, failures, retries).
- Provide a scheduled **orphan sweeper**: detect children without a parent, quarantine/soft delete, then delete after the grace period—do not bulk delete immediately.
- Audit storage periodically: objects without a DB reference and DB references without an object.
- Do not rely on `ON DELETE CASCADE`; its consequences are invisible and hard to bound per domain.

### D. Retention & legal hold

- Set retention per data type (logs, audit, transactions, temporary files) and run scheduled deletion.
- Data in dispute/audit can be placed under *legal hold*: an explicit exception from cleanup jobs, with an owner and review date.
- Deletion must be provable: record the time, scope, and actor who requested it.

Checklist:

- [ ] Schema changes have an idempotent backfill + verification plan, not a greenfield assumption.
- [ ] Queries filter soft delete; unique indexes use partial indexes.
- [ ] Every entity has a list of descendants cleaned when the parent is deleted.
- [ ] The orphan sweeper runs on a schedule, quarantines first, and its results are audited.
- [ ] Retention & legal hold are clear; hard delete has a runbook and evidence.
