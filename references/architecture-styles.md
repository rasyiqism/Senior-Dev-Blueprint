# Application Architecture Styles & Project Structure

> **Law:** Architecture is the set of boundaries that make change cheap. The senior default is a **modular monolith** with **feature-first** modules; heavier styles are earned by measured bottlenecks, never chosen for a resume.

**Canonical Ownership:**
- This guide (`architecture-styles.md`) owns **choosing** the application architecture style, project/directory structure, stack-specific directory trees, legacy repo mapping, and long-term debt/scaling guardrails.
- [`codebase-structure-modularity.md`](./codebase-structure-modularity.md) is canonical for file roles, line budgets, direct imports (no barrels), and `structure:check` enforcement.
- [`architecture-patterns.md`](./architecture-patterns.md) is canonical for runtime patterns (transactions, SingleFlight SWR, idempotent webhooks, no-FK integrity).
- [`stack-tooling.md`](./stack-tooling.md) is canonical for runtime, framework, database, and infra selection.

---

## 1. How a Senior Engineer Chooses (Long-Term Default)

1. **Constraints first:** Evaluate domain complexity, team size, deployment unit, scaling bottlenecks, compliance/tenancy, and expected product lifetime before drawing boxes.
2. **Design for 10×, not 1000×:** Keep reversible two-way-door decisions cheap; record irreversible one-way-door decisions in an ADR ([`decision-records-adr.md`](./decision-records-adr.md)) and in `docs/architecture.md` ([`assets/architecture-blueprint.md`](../assets/architecture-blueprint.md)).
3. **Default:** **Modular Monolith** + **Feature-First** directory structure. One deployable unit, explicit module seams, zero network hop tax.
4. **Scale by measured bottleneck:**
   `query & index → in-memory/Redis cache → background worker/outbox → read replica → extract hot module → separate service`

| Decision Input | Lean Toward | Avoid |
| :--- | :--- | :--- |
| 1–8 devs, single product, fast iteration | Modular monolith + feature-first | Microservices, heavy Clean/Onion ceremony |
| Complex invariants, strict audit/compliance | Modular monolith + Hexagonal / DDD contexts | Ad-hoc N-tier with DB queries in routes |
| Public SEO + dynamic app | Static/SSG + thin API, or SSR monolith | Client-only SPA for indexed landing pages |
| Long-running jobs (>10s), webhooks, emails | Modular monolith + worker + outbox | Blocking HTTP handlers |
| Heavy CPU/GPU hot path (video, ML, crypto) | Monolith + dedicated worker/Rust service | Rewriting the whole CRUD app in Rust |
| Multiple independent teams (>10 devs) & deploy cadences | Monorepo + bounded-context services | Shared database across services |

---

## 2. Application Architecture Styles Catalog

| Style | Fits When | Avoid When | Debt Trap | Scaling Path |
| :--- | :--- | :--- | :--- | :--- |
| **Layered Monolith (N-tier)** | Simple CRUD, prototypes, 1–3 devs | Domain rules cross many entities | Anemic services, god controllers, cross-layer leaks | Refactor into feature modules before splitting |
| **Modular Monolith (Default)** | Most SaaS, internal tools, B2B apps (1–15 devs) | Teams require independent deploy/runtime | Hidden cross-module DB joins bypass public API | Extract a single module behind HTTP/queue |
| **Hexagonal (Ports & Adapters)** | Complex domain, multiple external providers, high testability | Simple CRUD where ports are 1:1 boilerplate | Over-abstracted interfaces for single impl | Swap adapters without touching domain core |
| **Clean / Onion Architecture** | Long-lived enterprise core with strict framework isolation | Small teams or fast-moving MVPs | Excessive DTO mapping & ceremony slows delivery | Keep core pure; relax ceremony on thin CRUD |
| **Domain-Driven (Bounded Contexts)** | Large domains with distinct sub-languages (billing vs catalog) | Small apps where everything is one context | Premature context splits create sync overhead | Contexts become natural service boundaries |
| **Modular Monolith + Worker** | SaaS with emails, PDFs, webhooks, imports, AI jobs | Purely synchronous read-only sites | Unbounded retries, non-idempotent job handlers | Scale worker concurrency independently |
| **Event-Driven / Pub-Sub** | Loosely coupled workflows, audit streams, realtime fan-out | Simple request-response flows | Invisible control flow, hard-to-trace failures | Partition topics, add dead-letter queues |
| **CQRS + Read Models** | Asymmetric read/write load, complex reporting/dashboards | Standard CRUD with balanced reads/writes | Eventual-consistency bugs in UI state | Scale read replicas/materialized views |
| **Microservices** | Independent team scaling (>10 devs), isolated SLAs/runtimes | Small teams, unclear domain boundaries | **Distributed monolith** + ops/latency tax | Scale hot services independently |
| **Serverless / FaaS** | Spiky/unpredictable traffic, glue webhooks, thin APIs | Stateful WebSockets, long DB connection pools | Cold starts, vendor lock-in, scattered config | Move hot paths to long-lived containers |
| **BFF / API Gateway** | Multiple clients (Web, iOS, Android) needing tailored payloads | Single web client talking to one backend | Duplicated auth/validation across gateways | Keep business logic in core services, not BFF |
| **Static / SSG + Thin API** | Marketing sites, docs, blogs, SEO-first storefronts | Auth-heavy interactive dashboards | Rebuilding entire static site on frequent edits | Add island hydration or incremental builds |

For product-type to stack mapping, see [`stack-tooling.md`](./stack-tooling.md) §10.

---

## 3. Project & Directory Structure Catalog

### A. Structure Styles

| Structure Style | Layout Shape | Fits When | Cost / Debt Risk |
| :--- | :--- | :--- | :--- |
| **Type-First (MVC)** | `controllers/`, `services/`, `models/`, `views/` | Tiny CRUD (<10 endpoints) | Related files scatter across 5 folders; weak module boundaries |
| **Feature-First (Default)** | `features/<domain>/{ui,api,service,repo,schema,test}` | Most web/SaaS apps; scales cleanly with domains | Cross-feature imports must go through explicit public entrypoints |
| **Domain-First (DDD)** | `domains/<context>/{domain,application,infra,api}` | Complex business invariants, multiple bounded contexts | Higher folder depth; overkill for thin CRUD |
| **Layered by Role + Feature** | `src/{client,server,shared}/` with domain files inside | Full-stack monorepos/single-app repos (default scaffold) | Keep `shared/` strictly pure (types, Zod, constants) |
| **Hexagonal** | `domain/`, `application/`, `adapters/{in,out}` | Swappable external APIs, strict core isolation | Boilerplate if every table gets a port interface |
| **Clean / Onion** | `entities/`, `use-cases/`, `adapters/`, `frameworks/` | Enterprise core with long lifecycle | Mapping overhead between layers |
| **Monorepo** | `apps/{web,api,worker}`, `packages/{ui,db,config}` | Multiple deployables sharing types/UI | Requires workspace tooling and clear package ownership |
| **Flat / Single-File** | `index.ts`, `utils.ts` | One-off CLI scripts, prototypes | Unmaintainable past ~300 lines |

### B. Stack-Specific Directory Trees

Follow the repo's existing convention. For greenfield projects, use the tree matching the chosen stack:

**1. Vue 3 + Bun (Default Blueprint):** See canonical layout in [`codebase-structure-modularity.md`](./codebase-structure-modularity.md) §4 (`src/client/`, `src/server/`, `src/shared/`).

**2. React / Next.js (App Router):**
```text
src/
├── app/                      # Next.js routes, layouts, route handlers (thin)
├── features/<domain>/        # components/, hooks/, api.ts, schema.ts, server.ts
├── components/ui/            # Shared dumb UI primitives
├── lib/                      # db, auth, http, env, logger
└── server/                   # Shared server-only services/repositories
```

**3. SvelteKit:**
```text
src/
├── routes/                   # +page.svelte, +page.server.ts, +server.ts (thin)
├── lib/features/<domain>/    # Feature components, stores, schemas
├── lib/components/           # Shared UI primitives
└── lib/server/               # Server-only DB, auth, services
```

**4. Go (Standard Layout):**
```text
cmd/<app>/main.go             # Composition root & wiring
internal/<domain>/            # handler.go, service.go, repo.go, model.go
internal/platform/            # db, config, httpx, logger
migrations/                   # SQL migrations
```

**5. Python / FastAPI:**
```text
app/
├── api/routes/               # Thin FastAPI routers
├── domain/<context>/         # Pure business rules & entities
├── services/                 # Use-case orchestration
├── repositories/             # DB access
├── schemas/                  # Pydantic contracts
└── core/                     # config, db, security, logging
migrations/                   # Alembic migrations
```

**6. Rust / Axum:**
```text
src/
├── main.rs                   # Composition root & router
├── domain/                   # Pure types & invariants
├── application/              # Use cases & traits
├── infrastructure/           # SQLx/DB, external HTTP clients
└── api/                      # Axum handlers & extractors
migrations/                   # SQL migrations
```

### C. Mapping an Existing / Legacy Repo (No Big-Bang Rewrite)

1. **Inventory:** List top-level folders, entrypoints, and files exceeding line budgets.
2. **Identify seams:** Group existing files logically by domain/feature in `docs/architecture.md`.
3. **Define public entrypoints:** Pick one file per domain as its public API; forbid deep cross-domain imports for new code.
4. **Configure `structure.config.json`:** Adapt globs and path aliases to the repo's actual stack (`structure-check.ts` is glob-based and stack-agnostic).
5. **Ratchet:** Every PR holds or reduces boundary/budget violations; delete legacy files only once unused.

---

## 4. Long-Term Guardrails (Technical Debt & Scaling)

- **Dependency Rule:** Domain/core logic never imports UI frameworks, HTTP `Request`/`Response`, or ORM drivers directly; edges depend inward.
- **Seams Over Speculative Abstraction:** Apply the **Rule of Three**—do not create abstract factories or repository interfaces for a single implementation. Add a seam (interface/adapter) only when there are ≥2 implementations, an external volatility boundary (payment, email, LLM), or a module extraction trigger.
- **Technical Debt Ledger:** Deliberate shortcuts are allowed only when recorded in `docs/architecture.md` with: `ID | Shortcut & Cause | Impact | Owner | Trigger to Fix | Exit Plan | Review Date | Source`. Mark the code at the shortcut with `// shortcut: <limit/risk>, <trigger/when to upgrade>` and keep the ledger row as the durable record (the `Source` column can point to `file:line` or the marker). No silent shortcuts.
- **Scale Triggers (Act on Metrics, Not Vibes):**

| Measured Signal | First Action | Next Escalation |
| :--- | :--- | :--- |
| DB query p95 > 100ms | Add/fix index, eliminate N+1, paginate | SingleFlight cache → read replica |
| Request handler > 10s or timeout | Move work to background job + outbox | Scale worker pool / concurrency |
| Container RSS > 70% limit | Profile leaks, stream large payloads, lazy load | Vertical scale → split heavy worker |
| Sustained CPU > 60% | Profile & optimize hot path | Extract CPU-bound worker (e.g. Rust) |
| Deploy contention / team > 8–10 devs | Enforce strict module public APIs | Split deployable along bounded context |
| Frequent cross-module PRs | Module boundary is wrong—merge or redraw seam | Refactor domain ownership |

- **Review Cadence:** Revisit `docs/architecture.md` at major milestones, quarterly, and after every Sev-1/Sev-2 incident.
- **Anti-Patterns:** Distributed monolith (microservices sharing one DB), premature microservices, god module, cyclic dependencies, speculative abstraction, resume-driven architecture.

---

## 5. Definition of Done (Architecture)

- [ ] `docs/architecture.md` exists and matches the actual repo stack, topology, and directory tree.
- [ ] Chosen architecture style and rejected alternatives are recorded with constraints.
- [ ] Module boundaries and dependency direction are explicit and enforced (`bun run structure:check` or equivalent).
- [ ] One-way-door decisions have an ADR in `docs/adr/` with a rollback/exit plan.
- [ ] Any accepted technical debt is logged with an owner, trigger, and exit plan.
