# Rasyiqi Tech Stack & Tooling Guidelines

This document defines the **default greenfield stack** (Bun, Vue 3, Tailwind CSS v4, Drizzle ORM) and how to apply the blueprint's stack-agnostic principles to any existing codebase.

---

## 0. Stack-Agnostic Adaptation Matrix

When working on an **existing repository** or when the user specifies a different stack, **never rewrite the project to Bun/Vue**. Keep the project's stack and map the blueprint's contracts idiomatically:

| Blueprint Contract | Greenfield Default | React / Next.js | Svelte / SvelteKit | Go / Rust / Python API |
|---|---|---|---|---|
| **UI Primitives** (`AppIcon`, `BottomSheet`, `AppToast`) | Vue 3 SFCs (`assets/*.vue`) | `.tsx` components + CSS tokens | `.svelte` components + CSS tokens | N/A (API) or template partials |
| **State & Derived Data** | Vue `ref`/`computed` + composables | Hooks + TanStack Query / URL params | `$state`/`$derived` runes | Explicit request-scoped state |
| **Atomic Mutations & No-FK** | `db.transaction` (Drizzle) | Prisma `$transaction` / Drizzle / `pg` | Drizzle / `pg` transaction | `sqlx::Transaction` / `db.BeginTx` / SQLAlchemy `session.begin()` |
| **SingleFlight SWR Cache** | `assets/inMemoryCache.ts` | Port `inMemoryCache.ts` (pure TS) | Port `inMemoryCache.ts` (pure TS) | `singleflight.Group` (Go) / `tokio::sync::OnceCell` / `asyncio` lock |
| **Validation & Error Contract** | Zod + uniform JSON envelope | Zod + uniform JSON envelope | Zod/Valibot + JSON envelope | `validator`/Pydantic/`serde` + JSON envelope |
| **Manifests (`env`, `ui`, `structure`)** | `bun run env:check` / `ui:check` | Run via `bun`/`npx tsx` or CI | Run via `bun`/`npx tsx` or CI | Keep `env.manifest.json` + CI check |

---

## 1. Runtime & Package Management: **Bun** (Greenfield Default)

We standardize on **Bun** across all environments (development, testing, scripting, production).

### Why Bun?
- Instant zero-overhead startup and execution.
- Native TypeScript execution without transpile steps (`bun ./scripts/my-script.ts`).
- Blazing-fast test runner (`bun test`).
- Native cryptographic primitives (`Bun.password`, `Bun.CryptoHasher`).

### Standard `package.json` Scripts
```json
{
  "scripts": {
    "dev:server": "bun run --watch src/server/index.ts",
    "dev:client": "vite",
    "clean": "rm -rf node_modules/.vite dist",
    "build": "bun run locales:build && vite build",
    "preview": "vite preview",
    "start": "bun run src/server/index.ts",
    "db:generate": "drizzle-kit generate",
    "db:push": "drizzle-kit push",
    "db:seed": "bun run src/server/db/seed.ts",
    "typecheck": "bun run locales:build && tsc --noEmit",
    "locales:build": "bun ./scripts/split-locales.ts",
    "i18n:add": "bun ./scripts/i18n-add.ts",
    "test": "bun test src/__tests__/unit --timeout 30000 --parallel=1",
    "test:unit": "bun test src/__tests__/unit --timeout 30000 --parallel=1"
  }
}
```

---

## 2. Frontend: Vue 3 (Composition API) + TypeScript

### Strict Rules:
1. **`<script setup lang="ts">` exclusively**: Never use Options API (`export default { data() ... }`).
2. **Type-Safe Props and Emits**:
   ```vue
   <script setup lang="ts">
   interface Props {
     title: string;
     amount: number;
     status?: 'PENDING' | 'PAID' | 'EXPIRED';
   }

   const props = withDefaults(defineProps<Props>(), {
     status: 'PENDING'
   });

   const emit = defineEmits<{
     (e: 'update', id: string): void;
     (e: 'close'): void;
   }>();
   </script>
   ```
3. **Reusable Composables**: Extract complex reactive logic into clean composables placed in `src/client/composables/`:
   - `useCurrency()` for localized rupiah/dollar formatting.
   - `useToast()` for uniform tactile feedback.
   - `useAuth()` for session status, token handling, and role verification.

---

## 3. CSS: Tailwind CSS v4

Tailwind CSS v4 is used with CSS-first configuration and `@theme` directives.

### Best Practices:
- Keep styles strictly utility-based. Do not write custom CSS classes unless creating complex keyframe animations.
- Use arbitrary values sparingly; prefer semantic design tokens (`bg-neutral-50 dark:bg-neutral-900`, `border-neutral-200 dark:border-neutral-800`).
- Use container queries (`@sm:`, `@md:`, `@lg:`) for reusable UI widgets and blocks that must adapt to their container width rather than viewport width.

---

## 4. Database & ORM: Drizzle ORM

Drizzle provides end-to-end TypeScript safety with zero runtime code generation overhead.

### Schema Definition Standards:
- Place core/shared schemas in `src/server/db/schema.ts`; tables owned by a single domain may live in `src/server/modules/<domain>/schema.ts`. Seeding follows the same rule: the orchestrator is in `src/server/db/seed.ts` (see [Seed-First Data Law](./seed-first-law.md)).
- Always use a UUID primary key typed as `text` with a `gen_random_uuid()` default (or `defaultRandom()`), consistent with the starter [`db-schema-starter.ts`](../assets/db-schema-starter.ts).
- Explicitly define `created_at` and `updated_at` timestamps on all business entities.
- Store monetary values as integers (e.g., IDR in full units, USD in cents) to prevent floating-point rounding errors.
- **NO FOREIGN KEY CONSTRAINTS (Application-Level Integrity)**:
  - **Do not use foreign key constraints in the database** (`.references()`, `FOREIGN KEY ... REFERENCES`).
  - Relation columns are defined as plain typed columns (e.g. `userId: text('user_id').notNull()`) with an explicit index.
  - The existence of related entities and data integrity are managed entirely in the **Application Layer** inside atomic transactions (`db.transaction`).
  - **Reason**: avoids *lock contention* on referenced tables under high traffic, makes sharding/database splitting easier, speeds up migrations without constraint locks, and prevents `CASCADE DELETE` disasters that silently delete critical financial data.

```typescript
import { pgTable, text, timestamp, integer, boolean, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const orders = pgTable('orders', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`),
  storeId: text('store_id').notNull(), // No .references() - Plain indexed column
  buyerEmail: text('buyer_email').notNull(),
  totalAmount: integer('total_amount').notNull(), // in whole IDR
  status: text('status').notNull().default('PENDING'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index('orders_store_id_idx').on(table.storeId)
]);
```

---

## 5. Zero-Tolerance Quality Gates & Git Automation (Husky, Lint, Typecheck)

The Rasyiqi standard is **Zero Tolerance**: no compromise on TypeScript warnings or linter findings.

### A. Strict Typecheck & Linting
- **`tsc --noEmit` Must Exit 0 Errors**: the TypeScript build must pass with not a single type error.
- **Strict ESLint / Linter Must Exit 0 Errors**:
  - ❌ **`eslint-disable` IS STRICTLY FORBIDDEN**: Do not use `// eslint-disable-next-line` or `/* eslint-disable */` comments to hide problems!
  - ❌ **`@ts-ignore` / `@ts-nocheck` ARE FORBIDDEN**: Do not silence the TypeScript compiler.
  - ❌ **WILD `any` IS FORBIDDEN**: Do not use the `any` type carelessly as a shortcut.
- **"Solve, Don't Hide"**: fix the problem at its root cause, never sweep bugs under the rug!

### B. Git Hook Automation with Husky
Use **Husky** to lock quality code before it reaches the git repository:
- **`pre-commit` Hook**:
  ```bash
  #!/usr/bin/env sh
  . "$(dirname -- "$0")/_/husky.sh"

  bun run locales:build
  bun run typecheck
  bun run lint
  ```
- **`pre-push` Hook**:
  ```bash
  #!/usr/bin/env sh
  . "$(dirname -- "$0")/_/husky.sh"

  bun run test:unit
  ```

With these hooks, a git commit is automatically rejected if there is a single type error or linter violation.

### C. Fast Automated Unit Tests & Test Coverage Mandate
- **Comprehensive Unit Tests**: All critical business logic (financial calculations, coupons, HMAC signature verification, authorization middleware, input sanitization) must have unit tests in `src/__tests__/unit/`. The full pyramid, real DB tests, determinism, and flaky-test policy are in [Testing Strategy](./testing-strategy.md).
- **Must Monitor Test Coverage**:
  - Run coverage using `bun test --coverage`.
  - Primary coverage focus:
    - **Logic Coverage $\ge 85\%$** for financial calculation modules, quotas, and order state machines.
    - **Security Coverage 100%** for HMAC signature verification functions, anti-SSRF URL validators, and multi-tenant anti-IDOR tenant guards.
  - Every bug found requires a new *regression test case* before the bug is fixed (*Test-Driven Bug Fixing*).
- Tests run with `bun test`, targeting fast execution under 30 seconds.

### D. End-to-End (E2E) Integration Testing
Isolated unit tests are not enough to guarantee production reliability. Full upstream-to-downstream flow tests must run:
- **E2E Test Suites**: Stored in `src/__tests__/e2e/`.
- **Scenarios That Must Be Tested**:
  1. *Complete Checkout Flow*: buyer selects a product $\to$ creates an order $\to$ simulated HMAC-verified payment webhook $\to$ merchant balance settlement increases $\to$ digital product access opens.
  2. *Authentication & Session Lifecycle*: registration $\to$ login $\to$ authenticated route protection $\to$ session rotation $\to$ clean logout.
  3. *Tenant Isolation E2E*: ensure merchant A can never read or manipulate merchant B's data through the API.
- Run via `bun test src/__tests__/e2e/` before release or production deployment.

### E. Record Progress to Markdown (`.md`) Files Persistently
Professional system development **is forbidden from running without a transparent documentation trail**:
- **Work Log & Progress File**: every large feature effort, architecture refactor, or system fix session must record its status and achievements in a structured markdown file (e.g. `docs/progress.md`, `ROADMAP.md`, or a work-plan file in the repository).
- **Standard Progress Note Format**:
  1. **Goal & Scope**: what is being worked on and what the problem boundaries are.
  2. **Task List (*Checklist*)**: `[x]` for done, `[ ]` for pending.
  3. **Engineering Decisions (*Architectural Decision Records - ADR*)**: why solution A was chosen over solution B.
  4. **Test Results**: unit test status, test coverage, and typecheck verification.
  5. **Next Steps**: clear guidance for the next work step so context is not lost.

### F. In-Stride Documentation Law: Docs Are Written Alongside Code
Technical documentation is **an integral part of the code itself (*first-class engineering deliverable*)**, not side work postponed to the end of the project:
- ❌ **FORBIDDEN to Postpone Documentation (*Documentation Debt*)**:
  - Do not ship a new module or API endpoint without updating its technical documentation immediately. Postponing documentation leads to docs that are stale, inaccurate, or never written at all.
- ✅ **REQUIRED STANDARD: "In-Stride" Documentation (Continuous In-Stride)**:
  1. **In-Code Documentation (TSDoc)**: every composable, helper function, DTO interface, or service method must carry a concise TSDoc comment written as the function is written, explaining the business intent (*intent*), important parameters, and potential side effects.
  2. **Technical Markdown Guides (`docs/`)**: when building an integration feature (e.g. payment gateway webhooks, CAPI tracking modules, multi-tenant authorization systems), the guide document under `docs/` must be created or synced in the same work cycle.
  3. **"Show, Don't Tell" Principle**: technical documentation must include real, copy-pasteable code examples, JSON payload schemas, and concrete execution flows—not empty narrative paragraphs.

---

## 6. Environment Variable Hygiene & Anti-`.env` Pollution (Zero `.env` Bloat)

The firm Rasyiqi principle: **"Don't put everything in `.env`! Only variables that are truly secret, urgent, and fundamental belong in `.env`."**

> After defining the variables, register them in `config/env.manifest.json` and run `bun run env:check`. Never use `.env.example` as the source of truth — see [Env Single-Source & Sync Law](./env-config-sync.md).

### A. What MAY Go Into `.env`? (Only What Is Urgent & Fundamental)
1. **Credentials & True Cryptographic Secrets (*True Secrets*)**:
   - Private database connection strings (`DATABASE_URL`).
   - Encryption keys / session and token secrets (`JWT_SECRET`, `SESSION_SECRET`).
   - Third-party private keys or server API keys (payment gateway server secret, AWS S3 secret key, Resend API key).
2. **Production Environment Discriminators (*Core Environment Flags*)**:
   - `NODE_ENV=production` or `APP_ENV=production`.

### B. What Is FORBIDDEN From `.env`? (Anti-`.env` Pollution)
- ❌ **FORBIDDEN**: putting trivial configuration such as a port (`PORT=3000`), a default local URL (`APP_URL=http://localhost:3000`), or internal routes.
  - *Required Standard*: use **sensible in-code defaults**:
    ```typescript
    // ✅ RASYIQI STANDARD: defaults directly in code
    const port = Number(process.env.PORT) || 3000;
    const baseUrl = process.env.APP_URL || 'http://localhost:3000';
    ```
- ❌ **FORBIDDEN**: putting timeout limits, pagination limits, color parameters, UI text labels, or minor feature toggles into `.env`.
- ❌ **FORBIDDEN**: forcing developers to copy dozens of lines of non-critical variables in `.env.example` just to run the server locally. A healthy project must run immediately with the most basic configuration (`DATABASE_URL`).

### C. Dynamic Configuration Using Database Settings
For operational configuration that can change at any time in production (e.g. payment gateway toggles, plan quota limits, announcement templates, analytics tracking tags):
- Store it in a centralized database table (`systemSettings` based on structured JSON), instead of polluting the server `.env` file, which requires a *process restart* or redeployment every time it changes.

### D. 4-File Env Convention for Sandbox & Production Integrations
When the application integrates with third-party services that have Sandbox/Staging and Production lifecycles (e.g. payment gateways, couriers/logistics, banking, SMS/WhatsApp gateways), **the 4-file environment convention is REQUIRED**:

```text
├── .env.example       # Public schema template with dummy/placeholder values (committed to git)
├── .env.sandbox       # Complete configuration & credentials for the Sandbox / Test environment
├── .env.production    # Complete configuration & credentials for the Live Production environment
└── .env               # Current active local file (ignored by git / .gitignore)
```

#### Implementation Rules:
1. **`.env.example` (Documentation & CI/CD Template)**:
   - Committed to git as the *source of truth* for every variable the system needs.
   - **FORBIDDEN to put real secrets here**. Use obvious placeholders (`REPLACE_WITH_SANDBOX_KEY`).
2. **`.env.sandbox` (Test Environment Isolation)**:
   - Holds sandbox credentials, test callback URLs, and simulator endpoints.
   - Eliminates the panic risk of real money transactions being triggered in the development environment.
3. **`.env.production` (Real Production Credentials)**:
   - Holds production private keys, live webhook URLs, and primary database credentials.
   - Managed through a secret manager or a protected production CI/CD pipeline.
4. **`.env` (Active Local Working Copy)**:
   - The active environment file read directly by the runtime during default startup (`bun run dev`).
   - Developers can copy directly from sandbox for daily local needs:
     ```bash
     cp .env.sandbox .env
     ```
   - The `.env`, `.env.sandbox`, and `.env.production` files **must be listed in `.gitignore`** so secrets never leak to a public repository.
5. **Native Multi-Env Runner via Bun**:
   - Bun provides the native `--env-file` option without an external `dotenv` package:
     ```bash
     # Run with the sandbox profile
     bun --env-file=.env.sandbox run dev

     # Run with the production profile
     bun --env-file=.env.production run start
     ```

---

## 7. Tech Stack Priority Matrix 1–10 (By SEO Quality & VPS RAM/CPU Efficiency)

In the Rasyiqi engineering ecosystem, technology choices **are not made blindly on dogma**, but tailored to the needs of the real project. Still, every technology is scored and ranked strictly on two non-negotiable parameters:

1. **SEO Quality & Web Performance**: the ability to deliver instant HTML to bots/crawlers, TTFB (<50ms), Core Web Vitals (LCP < 1.2s, CLS = 0), and browser render speed.
2. **VPS RAM & CPU Efficiency**: minimal memory consumption (able to run smoothly on a cheap $4/month VPS with 1 vCPU & 1–2 GB RAM), *zero memory leaks*, and no CPU spikes at idle or under high traffic.

---

### A. Stack Priority Ranking Table (Tiers 1 Through 10)

| Rank | Layer & Technology | SEO Score | VPS RAM/CPU Efficiency | Engineering Rationale & Case Recommendation |
| :---: | :--- | :---: | :---: | :--- |
| **P-1** | **Drizzle ORM** (+ PostgreSQL / SQLite) | 10 / 10 | **10 / 10** (~0 MB ORM; +8–14 MiB when the DB pool is active) | **Primary Database Priority**. Zero runtime overhead. A pure query builder that emits raw SQL strings. Eliminates lock contention (no database foreign keys) and does not consume server RAM. |
| **P-1** | **Bun Runtime** | 10 / 10 | **10 / 10** (~9–17 MB idle; ~33 MB @100 rps with Postgres) | **Primary Runtime Priority**. Instant start, native TypeScript without a slow build step, ±2× less RAM and ±2.5× throughput vs Node.js (§8.B.2–B.3). Handles thousands of req/sec on a 1 vCPU VPS. |
| **P-1** | **Tailwind CSS v4** | 10 / 10 | **10 / 10** (0 MB runtime) | **Primary Styling Priority**. CSS-first compiler, produces a tiny CSS bundle (<15KB) with no unused classes, eliminating render-blocking resources in Lighthouse scores. |
| **P-1** | **Vue 3 (Vite) + Bot Prerender** / **Astro** / **Nuxt 3 SSG** | **10 / 10** | **9.5 / 10** (~28 KB gzip SPA; 0 KB JS for static Astro pages) | **Primary Frontend Priority**. For public sites/blogs/landing pages use Astro/Nuxt SSG (pure HTML up front). For interactive SaaS use Vue 3 Composition API with bot-prerender middleware. |
| **P-1** | **Elysia.js / Hono** (on Bun) | 10 / 10 | **10 / 10** (TTFB < 5ms) | **Primary Web Framework Priority**. Type-safe end to end, ultra-light, no reflection metadata that burdens the CPU. |
| **P-2** | **Kysely (TypeScript SQL Builder)** | 9.5 / 10 | **9.5 / 10** (~0 MB runtime) | Very good as a Drizzle alternative if the project needs a pure typed SQL query builder without schema-as-code abstraction. |
| **P-3** | **Svelte 5 / SvelteKit** | 9.5 / 10 | 9.0 / 10 (~20 KB gzip) | Very good choice for public web frontends. Reactive without a virtual DOM, small bundle, SEO-friendly. |
| **P-4** | **Node.js LTS + Fastify** | 8.5 / 10 | 7.6 / 10 (~18–33 MB idle; ~69 MB @100 rps with Postgres) | Alternative if the VPS does not yet support Bun and you are forced onto the traditional Node.js ecosystem. |
| **P-5** | **PostgreSQL Raw SQL (`postgres.js`)** | 9.5 / 10 | 9.5 / 10 (~5 MB RAM) | Very fast and efficient, but developers must manage migrations and type safety manually. |
| **P-6** | **Prisma ORM** | 7.0 / 10 | **4.0 / 10** (~150–250 MB RAM) | **AVOID on Low-Spec VPS**. Prisma runs a separate Rust Engine daemon that is memory-hungry and adds query latency. Often triggers OOM (*Out of Memory*) on a 1 GB VPS. |
| **P-7** | **Node.js + Express.js** | 7.0 / 10 | 5.0 / 10 (~90–150 MB RAM) | Legacy callback/promise-based architecture that is slow under high concurrency, not natively type-safe. |
| **P-8** | **Next.js (React Server Components)** | 8.5 / 10 | **3.0 / 10** (~350–600 MB RAM) | Good for SEO, but **very wasteful of VPS resources**. The Next.js Node.js server is memory-hungry, build time triggers 100% CPU spikes, and the large React bundle (~150KB+ gzip) slows mobile INP. |
| **P-9** | **TypeORM / MikroORM** | 6.0 / 10 | 3.5 / 10 (~180–300 MB RAM) | Heavy, legacy OOP architecture with slow decorator reflection, prone to memory leaks in long-running processes. |
| **P-10** | **NestJS Enterprise Monolith** | 6.0 / 10 | **2.0 / 10** (~250–500 MB RAM) | **AVOID for Startups / Low-Spec VPS**. Too many Spring-like abstractions, giant reflection dependencies, extremely high idle RAM consumption even before any traffic arrives. |

---

### B. Stack Adjustment Guidelines for Real Needs

When designing a new project, choose a stack combination from **Priority Tiers 1–3**:

1. **Public Web, News Portal, or Landing Page (SEO Is Everything)**:
   - **Primary Choice**: **Astro** or **Nuxt 3 (SSG Prerender)** + **Tailwind CSS v4** + **Drizzle ORM** (if dynamic data is needed).
   - **Result**: Lighthouse score 100/100, FCP < 0.5s, LCP < 0.8s, served as static files with 0 MB server RAM load.
2. **SaaS Applications, Merchant Dashboards, & High-Transaction Systems (VPS-Frugal & Real-Time UX)**:
   - **Primary Choice**: **Bun** + **Elysia / Hono** + **Vue 3 Composition API** + **Drizzle ORM (Zero-FK)** + **SingleFlight SWR Cache**.
   - **Result**: one $4/month VPS (1 vCPU, 1 GB RAM) can serve millions of transactions per month with total RAM usage stable under 150 MB. Bot crawlers are still served instantly via bot-prerender middleware.
3. **New Technology Evaluation Rule**:
   - If a developer wants to propose a new library or framework for the project, ask 2 mandatory filters:
     1. *"How many megabytes of RAM does it need at idle and under full traffic?"* (If >100 MB for a trivial feature $\to$ REJECT).
     2. *"What is its impact on Core Web Vitals (LCP, INP, CLS) and crawler indexing?"* (If it slows the browser $\to$ REJECT).

---

### C. Desktop & Android Stack Priority Matrix (Client Resource Efficiency)

Not only backend and web must be resource-frugal; **Desktop and Android** applications must also obey strict resource budgets:

#### 1. Desktop Stack Priority (RAM-Frugal & Installer Size):
| Rank | Technology | Idle RAM Consumption | Binary Size | Engineering Rationale |
| :---: | :--- | :---: | :---: | :--- |
| **D-1** | **Tauri v2 (Rust + Native OS WebView)** | **~30–50 MB** | **< 10 MB** | **Primary Desktop Priority**. Uses the OS-native WebView (WebKit on macOS, WebView2 on Windows) and a Rust backend. Starts in <200ms, no Chromium overhead. |
| **D-2** | **Flutter Desktop (C++ / Skia)** | ~60–80 MB | ~25–40 MB | Very consistent across platforms, direct GPU rendering without a webview, high performance. |
| **D-9** | **Electron (Node.js + Chromium)** | **350–600 MB+** | **120–200 MB+** | **AVOID IF POSSIBLE**. Bundling a full Chromium browser and Node.js for a simple app wastes user RAM and battery. |

#### 2. Android Stack Priority (Battery-Frugal, Anti-LMK, 60/120 FPS):
| Rank | Technology | Idle RAM Consumption | FPS & Responsiveness | Engineering Rationale |
| :---: | :--- | :---: | :---: | :--- |
| **A-1** | **Kotlin + Jetpack Compose** | **~40–60 MB** | **60/120 FPS Flawless** | **Primary Android Priority**. Modern native declarative UI, full memory control, no bridge overhead, best LMK protection on low-end devices. See [Android UI/UX Craft Guide](./android-ui-ux-craft.md). |
| **A-2** | **Flutter (Dart AOT + Impeller)** | ~65–85 MB | 60/120 FPS | Ahead-of-Time compilation straight to the ARM engine, consistent rendering performance, mature UI ecosystem. |
| **A-4** | **React Native (Hermes Engine)** | ~90–130 MB | 60 FPS (Depends on JSI bridge) | Good enough with the Hermes engine, but a higher RAM footprint and larger JS bundle. |
| **A-8** | **Capacitor / Cordova WebView Wrapper** | ~140–200 MB+ | Frequent Jank / Frame Drop | **AVOID for Core Apps**. Feels slow and lags on cheap Android devices, unresponsive gestures, frequently stuttering animations. |

---

## 8. Stack Selection Procedure: Frugal First, Taste Second

The rankings in §7 are raw material. The right stack decision is born from **project constraints**, not from whichever framework is currently trendy. The order is always: constraints → topology → runtime → framework → measure.

### A. Five Mandatory Steps Before Typing Code

1. **Gather constraints** (write them in `docs/progress.md`):
   - Do public pages need to be indexed by search engines? (SEO yes/no/partial)
   - Is the majority of the screen behind login? (app vs public site)
   - Desktop/offline needed? Native mobile needed? Realtime needed?
   - Estimated traffic (req/day, peak concurrency) and monthly VPS budget.
   - Team size, ops capability, release deadline, and who will maintain it 6 months from now.
   - Compliance obligations (data residency, audit, PCI) that lock the choice.
2. **Decide the topology first** (§9): one container, static FE + API, monolith + worker, or microservices. The wrong topology cannot be saved by a framework.
3. **Choose the runtime** (§8.C): default **Bun**; drop to Node only when a native dependency is not yet compatible.
4. **Choose the frontend framework based on render needs** (§8.D): static/SEO → Astro; Vue with SSR/SSG → Nuxt; login app → Vue 3 + Vite.
5. **Validate against budgets** (§8.B) and **measure**. Do not claim "frugal" without `docker stats`/`hyperfine`/Lighthouse numbers.

### B. Reference Resource Budgets (VPS 1 vCPU / 1 GB)

These numbers are **starting targets** for one small production instance, not vendor promises. Re-measure under real load.

| Metric | Budget | How to measure |
| :--- | :--- | :--- |
| RSS idle (whole container) | ≤ 120 MB | `docker stats --no-stream` after 5 minutes idle |
| RSS at 100 req/s | ≤ 250 MB | `oha`/`k6` 60 seconds + `docker stats` |
| Cold start until ready | ≤ 300 ms (Bun) / ≤ 500 ms (Node) | internal `ready_ms` or `listen` log − process start time, **not** `docker run` duration |
| Production image size | ≤ 250 MB with alpine base; ≤ 100 MB when compiled to a binary | `docker image ls` |
| Peak RAM during build | ≤ 1 GB | `docker build` + `time -v` |
| Initial JS (public page) | ≤ 100 KB gzip | `lighthouse` / bundle analyzer |
| Initial JS (login app) | ≤ 250 KB gzip | same as above |
| TTFB p75 | ≤ 200 ms | access log / APM |
| LCP p75 / INP p75 / CLS | < 1.2s / < 100ms / 0 | Lighthouse + field Web Vitals |
| Separate DB server RAM | ≤ 256 MB | `docker stats` / managed provider |

If a choice exceeds budget, it must bring a **measurable** benefit (not "better DX") or it is rejected.

### B.2 Pure JSON Endpoint, No DB (December 6, 2026)

The numbers in this table are no longer targets—they have been measured. Treat them as a comparison, not a promise: different machines and workloads produce different numbers. This is a **cost floor**, not an estimate for a real application; DB-backed and render versions are in §8.B.3–B.4.

**Measurement setup:**

- Identical workload on both runtimes: `GET /api/products` (20 JSON objects, ±1.3 KB) + `GET /healthz`.
- Elysia 1.4 + Bun 1.4.2 vs Fastify 5 + Node 24.21.0; multi-stage Dockerfile, `-alpine` base, production dependencies only.
- Container limits `--cpus=1 --memory=1g --memory-swap=1g` on Docker 29.10.1 (host 6 vCPU, 16 GB RAM), to mimic a 1 vCPU / 1 GB VPS.
- Load with `oha`: rate 100 rps (`-z 60s -q 100 -c 20`), throughput (`-z 30s -c 50`), RSS sampled with `docker stats --no-stream` mid-load, idle sampled after 300 seconds with no traffic.

| Metric | Budget | Bun + Elysia | Node + Fastify | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| RSS idle (300 seconds) | ≤ 120 MB | **8.8 MiB** | **18.2 MiB** | Both pass |
| RSS at 100 rps | ≤ 250 MB | **11.1 MiB** | **38.1 MiB** | Both pass |
| CPU at 100 rps | — | 3.0% of 1 core | 4.7% of 1 core | Light load |
| TTFB p75 at 100 rps | ≤ 200 ms | **0.84 ms** | **1.04 ms** | Pass (loopback) |
| Maximum throughput | — | **47.0k rps** | **21.8k rps** | Bun ±2.2× |
| p75 latency at max throughput | — | 1.0 ms | 2.2 ms | Stable |
| Cold start `ready_ms` (5 runs) | ≤ 300 / 500 ms | **9–17 ms** | **106–358 ms** | Bun passes; Node exceeded the limit in 2 of 5 runs |
| Alpine image + prod deps | ≤ 250 MB | **183 MB** | **262 MB** | Bun passes; Node over by 12 MB |
| Compiled binary image | ≤ 100 MB | **78 MB** (`bun build --compile`) | not tested | Passes, ready in 8.8 ms |

**What this measurement teaches:**

1. **Pure JSON endpoints are very cheap on both.** The 2× RAM gap (8.8 vs 18.2 MiB) is real, but both are far under budget. Do not use these numbers for a real application: Postgres driver, ORM, session store, and HTML rendering push RSS into the tens of MB (measured in §8.B.3). Measure your own application.
2. **`docker run` until HTTP 200 is not cold start.** Mean 5.8 seconds with a standard deviation of 3.9 seconds—dominated by the Docker daemon/overlay, not the runtime. What counts: the internal `ready_ms` from the logs, or the time from process start to the `listen` log.
3. **The previous 150 MB image budget was unrealistic** with an alpine base: the Bun production image is 183 MB and Node is 262 MB. The choice: raise the budget to 250 MB, or compile (`bun build --compile` → 78 MB, ready in 8.8 ms) and put it on a distroless/scratch base. For Node, the equivalent is SEA or bundling + a slim base.
4. **Node is sometimes still under 300 ms, but it cannot be relied on.** Two of five starts exceeded 300 ms (321, 358, 353 ms) on 1 vCPU; that is why the cold start cell now separates the Bun limit (300 ms) and the Node limit (500 ms).
5. **Loopback TTFB is not a production number.** 1 ms on localhost means nothing once TLS, reverse proxy, and DB queries are added. Add those layers before concluding anything about user experience.

**Not yet validated, do not claim:** field LCP/INP/CLS (lab Lighthouse is in §8.B.4 and that is not field data), concurrency above 50 connections, endpoints that write data inside transactions, and behavior when 1 GB of memory is genuinely exhausted (OOM kill).

### B.3 DB-Backed Application: Postgres 17 + Drizzle (December 6, 2026)

§8.B.2 is too cheap because it does not touch the database. Here the workload adds a `GET /api/products` that actually queries through Drizzle: `select ... limit 20` from 500 indexed rows, pool of 10 connections.

**Measurement setup:**

- Elysia 1.4 + Bun 1.4.2 vs Fastify 5 + Node 24.21.0; Drizzle 0.44 + `postgres.js` driver.
- Postgres 17-alpine in a separate container (500 rows of data, `--cpus=1 --memory=512m`), app at `--cpus=1 --memory=1g --memory-swap=1g`.
- `ready_ms` is counted after a successful `select 1`, so it already includes the DB handshake—not just `listen`.
- Same `oha` load as §8.B.2: 100 rps (`-z 60s -q 100 -c 20`) and maximum (`-z 30s -c 50`).

| Metric | Budget | Bun + Elysia + Drizzle | Node + Fastify + Drizzle | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| RSS idle (300 seconds) | ≤ 120 MB | **17.1 MiB** | **32.6 MiB** | Both pass |
| RSS at 100 rps | ≤ 250 MB | **33.0 MiB** | **69.1 MiB** | Both pass |
| CPU at 100 rps | — | 14.7% of 1 core | 28.0% of 1 core | Still comfortable |
| p75 / p99 latency at 100 rps | TTFB p75 ≤ 200 ms | **3.4 / 5.1 ms** | **3.7 / 8.3 ms** | Pass (loopback) |
| Maximum throughput | — | **4,708 rps** | **1,840 rps** | Bun ±2.6× |
| p75 latency at max throughput | — | 30 ms | 73 ms | Node starts queueing |
| Peak RSS at max throughput | ≤ 250 MB | **44.2 MiB** | **76.9 MiB** | Both pass |
| Cold start `ready_ms` (5 runs) | ≤ 300 / 500 ms | **29–82 ms** (median 36) | **91–459 ms** (median 117) | Pass; Node 1 run 459 ms |
| Alpine image + prod deps | ≤ 250 MB | **159 MB** | **281 MB** | Bun passes; Node over by 31 MB |
| Postgres RSS (separate container) | ≤ 256 MB | 31.5 MiB idle / **58.8 MiB** under load | — | Pass |
| Postgres CPU when Bun at 4.7k rps | — | 74% of 1 core | — | DB becomes the limit too |

**What this measurement teaches:**

1. **Driver + ORM raise real RSS.** Compared with the pure JSON endpoint: +8 MiB (Bun) / +14 MiB (Node) at idle, +22 / +31 MiB at 100 rps. The §8.B.2 numbers remain useful as a floor, not an application estimate.
2. **The runtime gap widens under load.** 2.1× RSS and 2.6× throughput. Node also recorded a 392 ms latency spike at 100 rps—a tail that does not appear on Bun.
3. **At 100 rps both use < 30% of one core.** The 1 vCPU budget only starts to bite at ±1.8k rps (Node) and ±4.7k rps (Bun).
4. **4.7k rps is the DB + pool limit, not the Bun limit.** When Bun serves 4.7k rps, Postgres itself uses 74% of one core. Adding connections without indexes and `limit` only moves the queue.
5. **DB-backed cold start is dominated by the handshake.** Bun 29–82 ms, Node 91–459 ms. Do not promise "< 10 ms" for an application that touches the DB.

### B.4 Frontend: Static Astro vs Vue SPA (December 6, 2026)

**Measurement setup:** one identical landing page (hero, 6 feature cards, 3 pricing plans, footer, mobile menu) built twice: Astro 5 `output: static` vs Vue 3.5 + Vite 7 SPA. Lighthouse 13.7 CLI, default mobile emulation (4× CPU throttling + slow network), 3 runs with the median taken, served by a local server without CDN/Brotli.

| Metric | Budget | Static Astro | Vue 3 SPA |
| :--- | :--- | :--- | :--- |
| Initial JS (gzip) | ≤ 100 KB | **0 KB** | **27.5 KB** |
| CSS (gzip) | — | 1.2 KB | 1.1 KB |
| HTML (gzip) | — | 1.6 KB | 0.4 KB |
| Total initial transfer | — | **±2.8 KB** | **±29 KB** |
| LCP p75 (lab, mobile) | < 1.2 s | **0.75 s** | **1.30 s** |
| TBT (lab, mobile) | < 100 ms | 66 ms | 48 ms |
| CLS | 0 | **0** | **0** |
| Performance | 98+ | **100** | **100** |
| Accessibility / Best Practices | 100 | 100 / 100 | 100 / 100 |
| SEO | 100 | 92* | 92* |
| Unused JS on first load | — | 0 B | 38.3 KB |

\*SEO 92 on both builds because the benchmark server did not provide `robots.txt`—a measurement tool artifact, not a stack difference.

**What this measurement teaches:**

1. **The Performance score does not distinguish the two** (100 vs 100) because LCP 1.3 s is still under the 2.5 s threshold. What distinguishes them is LCP (0.75 vs 1.30 s) and bytes (±2.8 vs ±29 KB). Do not use the score as the only gate.
2. **27.5 KB gzip is still far under the 100 KB budget**, so bundle size is not the problem here. The SPA problem is empty HTML: LCP waits for JS to execute. For public pages, 0 KB JS beats a bundle that is "still small".
3. **38.3 KB of the Vue bundle is unused on first load.** The bundle is paid in full even though its features are not used yet.
4. **The "initial JS ≤ 100 KB gzip" budget is an upper bound, not a target.** A marketing page that needs a framework just to render text has already lost before it is measured.
5. **TBT is lower on Vue (48 vs 66 ms) and that is run-to-run noise** (Astro range 3.6–77.4 ms). Do not draw conclusions from a difference < 20 ms.

### C. Backend Runtime & Language Hierarchy

| Option | When it wins | Honest cost |
| :--- | :--- | :--- |
| **Bun + Elysia/Hono** | **Default for all web/API projects**. Instant startup, native TS, low TTFB, small idle RAM. | Younger ecosystem; some Node libraries need testing. |
| **Node.js LTS + Fastify/Hono** | A native dependency does not yet run on Bun, or the team knows Node very well. | RSS ±2× Bun, slower startup. |
| **Rust (Axum/Actix)** | CPU-bound hot paths: image/PDF processing, heavy cryptography, very high-throughput gateways, or extreme memory limits. | Much higher development & compile cost; large binaries; slow iteration. **Not a CRUD default.** |
| **Go** | The team already uses Go, needs a single binary + easy concurrency, simple deployment. | Low RSS, but a stiffer type/ORM ecosystem and CRUD needs more code; not a choice for JS teams. |
| **Python/JVM/.NET** | Required by enterprise integration, ML, or an existing team. | Highest RSS & startup time in this class; run as a separate service, not a default. |

Rule: **Rust enters only for services that genuinely need it**, called over HTTP/queue from the Bun monolith—not a rewrite of the entire CRUD application in Rust.

### D. Frontend: Choose by Render Needs, Not Taste

| Need | Choice | Resource & SEO notes |
| :--- | :--- | :--- |
| Public pages, blogs, company profiles, catalogs that must be indexed | **Astro** (static/SSG) + **`@astrojs/vue` islands** where interactive | Finished HTML, initial JS near 0 on static parts; hydrate Vue islands only with `client:visible` / `client:idle`. |
| Public site + needs dynamic per-request data/SSR | **Nuxt 3 (SSR/ISR) / Astro SSR + `@astrojs/vue`** | There is a server process; monitor RAM & cache. |
| SaaS/dashboard behind login | **Vue 3 + Vite (SPA)** | SEO is irrelevant; 150–250 KB gzip JS is still reasonable. |
| Public + app in one product | **Astro (`@astrojs/vue` islands) for public pages + Vue SPA on app routes** | Two entries, one repo; share UI tokens/components without forcing SPA on marketing pages. |
| Native mobile | **Kotlin + Compose** (Android) / **SwiftUI** (iOS) | See [Android UI/UX Craft](./android-ui-ux-craft.md). |
| Desktop | **Tauri v2** if OS access is needed; web/PWA if that is enough | Tauri uses the OS WebView; Electron only if absolute Chromium consistency is required. |

Prohibitions: using an SPA for pages that must rank without prerender/SSR; using heavy SSR for an internal dashboard that is not indexed.

### E. SEO: What Actually Affects Ranking

| Factor | Supporting stack | Risky stack |
| :--- | :--- | :--- |
| Initial HTML contains content | Astro, Nuxt SSR/SSG, Hono/Elysia SSR | SPA without prerender |
| Meta & OG readable by social crawlers | SSR/SSG + server-side `head` | Meta injected by JS (OG is not executed by many crawlers) |
| TTFB & LCP | Static edge/CDN, Bun, SWR cache | Heavy SSR process, N+1 queries, large Node |
| Structure & canonical | Server-rendered routes, static sitemap | Hash routing, content only in modals |
| INP | Small initial JS, island hydration | Large React/Next bundle on cheap devices |

Honest note: Google can render JS, but it enters a **render queue** and is not guaranteed to be fast; Bing and other crawlers are less consistent. For pages whose value comes from search/sharing, **serve HTML**. For applications behind login, SEO is not a deciding factor—do not sacrifice simplicity for SSR that is never used.

### F. API Cost & Runtime Resource Limits

Cheap resources on a VPS are not permission to waste CPU, memory, or API bills:

- **Uploads & payloads**: limit file/body size, MIME type, items per request, and export rows; reject before expensive parsing/transformation.
- **Paid APIs**: forbidden to call per item inside a loop without batching; require cache/dedupe, concurrency cap, timeout, retry budget, and circuit breaker.
- **Queries & analytics**: aggregate in SQL/scheduled jobs; do not pull thousands of rows into the application to compute. Check `EXPLAIN` for hot queries.
- **Memory**: stream large files, paginate, and cap concurrency—do not load the whole dataset into RAM.
- **Cost observability**: record call counts/quota per provider, budget alerts, and rate-limit expensive public endpoints.

Behavior & decision details: [Senior Engineer Operating Model](./engineering-judgment.md) §10.

---

## 9. Topology: One Container, Split FE/BE, or Microservices?

### A. Default: Modular Monolith, One Container

For almost every new project in this profile (team of 1–5, small VPS, SaaS/commerce), the default is:

```text
[1 Bun/Elysia container]
  ├─ /api/*        domain modules (auth, orders, billing)
  ├─ /assets/*     frontend build output (static)
  ├─ SSR/prerender public pages (if any)
  └─ /healthz /readyz
        │
        └─ managed DB / separate DB container
```

One container does not mean one file. Module boundaries are still enforced via [Codebase Structure & Modularity Law](./codebase-structure-modularity.md), and heavy jobs still move out to workers/queues.

### B. Four Topologies and Their Migration Signals

| Topology | Fits | Strengths | Real cost | Move when… |
| :--- | :--- | :--- | :--- | :--- |
| **1-container monolith** | 0–1 million requests/day, small team, one business domain | Deploy 1 artifact, easy debugging, lowest RAM | Vertical scaling only; one bug can bring everything down | Different scaling/security needs per part |
| **Static FE (CDN) + API container** | SEO public site + app; large read traffic | FE free on CDN, light API, independent deploys | Two pipelines, CORS/API contract must be maintained | FE & BE released by different teams/cadence |
| **Monolith + worker container** | Has email, imports, PDF, webhooks, cron | Request path stays fast; jobs can be retried | Needs a queue + job observability | Jobs > 10 seconds or need CPU isolation |
| **Microservices** | Organization > ~20 engineers, domains with different scale/regulation | Independent scaling & ownership, failure isolation | Network hops, tracing, contract versioning, on-call, 3–10× infra cost | **Almost never** for a small new project |
| **Serverless/edge** | Spiky traffic, event tasks, light endpoints | Zero cost at idle | Cold start, runtime limits, vendor lock-in, hard debugging | Very low idle load & team is ready |

### C. Decision Tree

```text
Are there public pages that must be indexed?
├─ yes, and most of the content → static FE/SSG (CDN) + thin API
├─ yes, a small part (marketing) → 1 container (API + assets) or a separate Astro
└─ no (everything behind login) → SPA + API

Is there work > 10 seconds / CPU-heavy?
├─ yes → add a worker + queue (outbox, idempotent)
└─ no → keep 1 container

Does part of the system genuinely need different scale/regulation?
├─ yes, and the team has ops capacity → split THAT ONE service only
└─ no → keep the modular monolith
```

**Microservices are not a reward for a "tidy" architecture.** They are an operational cost paid every day. Split only when there is a measurable reason: drastically different CPU/RAM needs, sensitive data isolation, or genuinely separate teams.

### D. Boundaries That Remain Mandatory Even With One Container

- Domain modules with one-way dependency direction; no circular imports.
- DB queries only from the server layer; the frontend never touches the DB.
- Heavy jobs, email, and outgoing webhooks go through the queue—not `await` in the request handler.
- DB as a separate service (except SQLite for small applications with tested backups).
- `healthz`/`readyz`, graceful shutdown, migrations with locks ([Deployment & CI/CD](./deployment-cicd.md)).
- One immutable image, configuration via the env manifest ([Env Sync](./env-config-sync.md)).

### E. Checklist Before Splitting a Service

- [ ] There is a metric showing one part needs different resources/scale.
- [ ] There is a versioned, idempotent API/event contract.
- [ ] There is cross-service `requestId` tracing and a failure dashboard.
- [ ] There is a data strategy: separate DB or isolated schema, no cross-service joins.
- [ ] There is an on-call/runbook for each new service.
- [ ] The additional infra cost has been calculated and accepted.

If any of these is missing, stay with a modular monolith.

---

## 10. Stack Fit by Product Type

| Product type | Frontend | Backend | Data | Selection notes |
| :--- | :--- | :--- | :--- | :--- |
| **Landing/company profile** | Static Astro | No API needed (form → email/webhook) | — | Maximum SEO, ~0 cost; do not bring an app framework. |
| **Blog/news portal** | Astro/Nuxt SSG | Light read API | Postgres/SQLite | HTML content, sitemap, CDN cache. |
| **Online store/catalog (SEO)** | Astro/Nuxt SSR for catalog + Vue SPA for checkout | Bun + Elysia | Postgres + Drizzle | Catalog must be HTML; cart may be SPA. |
| **SaaS dashboard** | Vue 3 + Vite SPA | Bun + Elysia monolith | Postgres + Drizzle | SEO irrelevant; focus on INP & RAM. |
| **Product with marketing + app** | Astro (public) + Vue (app) | One API | One DB | Separate entries, not two random codebases. |
| **API/webhook only** | — | Bun + Elysia/Hono; Rust only for hot paths | Postgres + queue | OpenAPI contract, idempotency, observability. |
| **Realtime/collaboration** | Vue + WebSocket/SSE | Bun (native WebSocket) | Postgres + Redis (optional) | Test slow connections & reconnect. |
| **Offline desktop** | Tauri v2 (web UI) | Local Rust/TS logic | Local SQLite + sync | Only if filesystem/OS access is genuinely needed. |
| **Android app** | Kotlin + Compose | Bun API | Postgres | RAM budget < 80 MB ([Android Craft](./android-ui-ux-craft.md)). |
| **Internal tool** | Vue SPA | Bun + Elysia | Postgres/SQLite | Prioritize release time; no SSR. |

---

## 11. Communicating Trade-offs to the User

A "choose a stack" request hides an expensive architectural decision. The agent's job is not to choose silently and hope the user agrees, nor to dump ten options without a recommendation.

### A. When to Decide Alone vs Present Options

| Situation | Correct behavior |
| :--- | :--- |
| Repo already has a clear stack | **Follow it.** Do not offer migrations unless asked. |
| New project, clear constraints (e.g. "SEO landing page") | **Decide** the most frugal option that meets the constraints, state the reason. |
| New project, conflicting constraints / large impact (native vs web, infra cost, team) | **Present 2–3 options** with trade-offs and a default recommendation. |
| Irreversible decision (DB migration, backend language swap, mobile release) | **Ask first** before executing. |
| User names a specific technology | **Respect it**, but state one real risk if any (without arguing taste). |

### B. Recommendation Format (maximum 3 options)

Every option must contain these six lines—no fake benchmark tables:

1. **Fits when** — one sentence on the constraint it satisfies.
2. **Estimated resources** — idle/container RAM, image size, initial JS (rough, say "estimate").
3. **SEO** — initial HTML? needs SSR? irrelevant?
4. **Release time & risk** — faster/slower, mature or young dependencies.
5. **Operational cost** — rough VPS/DB/CDN per month, who maintains it.
6. **Why not choose it** — why the other options lose for this case.

Then close with **one default recommendation** and **one question** only if there is a decision genuinely in the user's hands (budget, target platform, deadline).

### C. Short Answer Template

```text
Recommendation: Bun + Elysia + Vue 3 (SPA) + Postgres/Drizzle, one container.
Reason: most of the screen is behind login (SEO irrelevant), initial traffic < 50k/day,
small team. Estimate: RSS idle 20–40 MB without DB / 40–80 MB with DB, image ≤ 250 MB alpine (≤ 100 MB when the binary is compiled), initial JS ~28 KB gzip for the SPA.
Alternative: Astro + thin API if indexed public pages are needed later;
Rust only if there is heavy CPU processing—not for CRUD.
Risk: the database stays a separate service; a worker must be added when jobs > 10 seconds appear.
```

### D. Prohibitions

| Prohibition | Consequence |
| :--- | :--- |
| Saying "X is 10× faster" without a source/measurement | False claim, wrong decision |
| Offering 6+ options without a recommendation | User paralyzed with choice |
| Choosing microservices for a one-person project | Ops cost without benefit |
| Forcing Rust/Next.js onto a 1 GB VPS without warning | OOM in production |
| Suggesting a stack migration on a repo that already works | Scope creep & regression risk |
| Equating "popular" with "fits" | Hype stack, not a needs stack |

---

## 12. Stack Decision Checklist

- [ ] Project constraints written down: public SEO yes/no/partial, login-walled, desktop/mobile, traffic, budget, team, deadline.
- [ ] Topology chosen explicitly (1 container / static FE + API / + worker / microservices) with a reason.
- [ ] Default runtime Bun; deviations have a technical reason (compatibility, CPU-bound).
- [ ] Frontend chosen by render needs, not taste.
- [ ] Pages that must be indexed are served as HTML (SSG/SSR), not an SPA without prerender.
- [ ] Resource budget (§8.B) agreed and measured after implementation.
- [ ] Chosen stack, architecture style, directory structure, and debt/scaling guardrails recorded in `docs/architecture.md` ([`assets/architecture-blueprint.md`](../assets/architecture-blueprint.md); see [`architecture-styles.md`](./architecture-styles.md)).
- [ ] No microservices without metrics, contracts, tracing, and runbooks.
- [ ] Jobs > 10 seconds leave the request path to a worker/queue.
- [ ] The recommendation to the user contains 6 trade-off lines + one default + one question (if needed).
- [ ] Performance claims backed by measurement numbers, not estimates presented as fact.
