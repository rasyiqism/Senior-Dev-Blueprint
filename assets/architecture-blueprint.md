# Architecture Blueprint — `<Project Name>`

> **Source of truth:** Keep this 1-page blueprint in sync with the codebase. Update it whenever stack, topology, module boundaries, or accepted debt change. See [`references/architecture-styles.md`](../references/architecture-styles.md) for catalogs and guardrails.

## 1. Constraints & Context

- **Product & Users:** `<1-line summary of what the app does and who uses it>`
- **Render / SEO:** `<Public SEO needed (SSG/SSR) | Login-walled SPA | Hybrid>`
- **Tenancy & Auth:** `<Single-tenant | Multi-tenant orgs | Public + Admin>`
- **Scale & Budget:** `<Expected DAU/RPS, VPS/cloud budget, target RSS & p95>`
- **Team & Lifetime:** `<Team size, expected lifespan, compliance needs>`

## 2. Architecture Style & Stack Decision

- **Architecture Style:** `<e.g., Modular Monolith + Background Worker>`
- **Directory Structure Style:** `<e.g., Feature-First / Layered by Role>`
- **Stack:** `<Runtime, Framework, UI/CSS, DB/ORM, Queue/Cache>`
- **Rejected Alternatives:** `<Option A — why rejected; Option B — why rejected>`
- **Related ADRs:** `<docs/adr/0001-*.md>`

## 3. Deployment Topology

- **Runtime Units:** `<e.g., 1 app container (web + API) + managed Postgres + optional worker>`
- **External Dependencies:** `<Payments, Email, Object Storage, LLM, OAuth>`

## 4. Directory Structure & Module Map

```text
src/
├── client/          # UI views, components, composables (no server imports)
├── server/          # Routes (thin) -> services -> repositories -> db
└── shared/          # Pure Zod schemas, types, constants
```

- **Enforced via:** `structure.config.json` (`bun run structure:check`)
- **Domain Modules & Public Entrypoints:**
  - `<domain-a>`: `<owner / public files>`
  - `<domain-b>`: `<owner / public files>`

## 5. Data Flow, Transactions & Trust Boundaries

- **Write & Transaction Boundary:** `<e.g., All multi-table writes run inside db.transaction with FOR UPDATE; no DB foreign keys>`
- **Trust Boundaries:**
  - `Client -> Server`: `<Zod validation, __Host- session cookie, RBAC guard>`
  - `Server -> External`: `<safeOutboundFetch (anti-SSRF), timeouts, circuit/retry>`
  - `Webhooks -> Server`: `<HMAC signature verification + idempotency key>`

## 6. Non-Functional Budgets

- **Initial JS (gzip):** `<e.g., <= 120 KB>`
- **Core Web Vitals:** `<LCP < 1.2s, INP < 100ms, CLS = 0>`
- **API Latency (p95):** `<e.g., < 150ms>`
- **Container RSS:** `<e.g., <= 250 MB>`

## 7. Long-Term Guardrails (Debt Ledger & Scale Triggers)

### Accepted Technical Debt

| ID | Shortcut & Cause | Impact | Owner | Trigger to Fix | Exit Plan | Review Date |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TD-01` | `<e.g., In-memory rate limiter>` | `<Single-instance only>` | `<owner>` | `<2+ app replicas>` | `<Swap to Redis adapter>` | `<YYYY-MM-DD>` |

### Scale Triggers

- `<e.g., DB p95 > 100ms -> add index / SingleFlight cache / read replica>`
- `<e.g., Jobs > 10s -> move to worker queue + outbox>`

## 8. Verification Invariants

- `bun run typecheck && bun test && bun run build`
- `bun run structure:check && bun run env:check && bun run ui:check && bun run db:check`
