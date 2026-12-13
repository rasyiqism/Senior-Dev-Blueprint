---
name: senior-dev-blueprint
description: >-
  Full-stack engineering blueprint for web apps and SaaS.
  Use when designing, building, scaffolding, or refactoring full-stack applications requiring anti-slop UI/UX,
  the Rasyiqi signature style library (SIG-01 Warm Amber Editorial: SitusBisnis-style slate + amber, hairline rails, type-led heroes),
  open-layout anti-box composition, mobile-first app-like UI (full-edge mobile, thumb-zone actions, bottom sheets),
  auth/RBAC/session hardening, testing pyramid, CI/CD & safe migrations, observability, background job queues, transactional email,
  seed-first demo data, env manifest sync (no drift or dead keys),
  UI consistency memory (ui-manifest.json), tactile micro-interactions,
  custom vector AppIcon system, stack-agnostic principles (default greenfield stack: Bun, Vue 3, Tailwind CSS v4, Drizzle ORM), multi-tier security (anti-SSRF, anti-IDOR, HMAC idempotency), SingleFlight SWR, and modular i18n.
license: MIT
compatibility: Universal. Compatible with all AI agents supporting the agentskills.io standard (Antigravity, Claude Code, Cursor, OpenAI Codex, GitHub Copilot, Roo Code, Cline, Windsurf).
metadata:
  author: rasyiqi
  version: "1.23.0"
  specification: "https://agentskills.io"
  repository: "https://github.com/rasyiqism/Senior-Dev-Blueprint"
---

# Senior Dev Blueprint

Battle-tested engineering standards, anti-slop UI/UX, zero-trust security, and agentic workflows for modern web apps and SaaS. Treat these principles as the **default engineering law**, adapting idiomatically to any existing stack.

> **Activation & Anti-Skip Lock:** On first activation in a session, resolve the Task Mode below and state **`blueprint active: Mode <A|B|C|D|E> (<reason>).`** before editing or planning. Another workflow, brainstorm, or time pressure never replaces the `SDB-*` Hard Gates below—**naming a gate is not the same as running it.**

---

## 1. Execution DAG & Task-Mode Router

To minimize context bloat and prevent *lost-in-the-middle* drift, **read only the references required for your current Task Mode** (compiled from [`workflows/blueprint.icvs`](./workflows/blueprint.icvs) into [Workflow DAG](./references/workflow-dag.md)):

```mermaid
flowchart LR
  P["Prompt"] --> P0["Pillar 0: Read Repo + Intent-to-Spec"]
  P0 --> R{"Task Mode"}
  R -->|"Mode A: New App"| MA["Scaffold + Stack + Layout + Seed"]
  R -->|"Mode B: Add Feature"| MB["File Map + Parallel Tracks + UI Manifest"]
  R -->|"Mode C: UI Audit"| MC["Design Read + 3 Dials + Browser Loop"]
  R -->|"Mode D: Bugfix / Sec"| MD["Reproduce + Root Cause + Regression Test"]
  MA & MB & MC & MD --> V["Gates: typecheck, test, ui:check, env:check, structure:check, Browser 390/1440"]
  V --> H["Checkpoint Commit + Vibecoder Handoff"]
```

| Task Mode | Trigger | Mandatory References to Load First |
| :--- | :--- | :--- |
| **Mode A — New App / Scaffold** | Greenfield app, MVP, or full-stack setup | `engineering-judgment.md`, `zero-bug-lifecycle.md`, `stack-tooling.md`, `open-layout-mobile-first.md`, `seed-first-law.md` |
| **Mode B — Add Feature** | New endpoint, page, or full-stack flow | `engineering-judgment.md`, `architecture-patterns.md`, `ui-consistency-memory.md`, `codebase-structure-modularity.md`, `ai-agent-orchestration.md` |
| **Mode C — UI Polish / Audit** | Landing page, dashboard, mobile UX, or review | `ui-ux-craft.md`, `open-layout-mobile-first.md`, `ux-interaction-design.md`, `style-library.md`, `code-review-mentoring.md` |
| **Mode D — Bugfix / Security** | Error, race condition, auth/IDOR, webhook | `engineering-judgment.md`, `security-compliance.md`, `auth-rbac-session.md`, `testing-strategy.md`, `incident-postmortem.md` |
| **Mode E — Deploy / Ops** | CI/CD, Docker, migrations, monitoring | `deployment-cicd.md`, `observability.md`, `env-config-sync.md`, `incident-postmortem.md` |

---

## 2. Quick Navigation & Reference Guides

0. [Senior Engineer Operating Model](./references/engineering-judgment.md): **READ FIRST.** Codebase archaeology, dependency restraint, smallest diff, checkpoint commits, Intent-to-Spec translator, methodical debugging, honest verification, trade-off/ADR-lite, human approval gates, and Vibecoder-Safe Handoff.
1. [Design System & Tokens](./references/design-system.md): Formal tokens, CSS variables, concentric radius, spacing grid, primitives.
2. [UI/UX & Design Craft](./references/ui-ux-craft.md): Anti-slop visual system, 5 AI Slop Sins, 5-state coverage, Design Read + 3 Dials, Purpose-Gate, Dual Mode (`During` vs `After`), 4-Block Delivery Gate.
3. [UI Consistency & Memory Law](./references/ui-consistency-memory.md): `docs/ui-manifest.json` contract, reuse-before-create, `bun run ui:check`. Starter: [`ui-manifest.json`](./assets/ui-manifest.json).
4. [Open Layout & Mobile-First App Law](./references/open-layout-mobile-first.md): Anti-box default (whitespace → hairline → band → well → card), `390px` full-edge mobile, thumb-zone actions, bottom sheet, horizontal KPI rail.
5. [Signature Style Library](./references/style-library.md): Named styles (`SIG-01`, etc.); pick one per project via [`style-template.md`](./references/style-template.md).
6. [Style Catalog (100 Combinative)](./references/style-catalog.md): 100 anti-slop combinative styles for fast exploration.
7. [SIG-01 Warm Amber Editorial (SitusBisnis)](./references/signature-taste-warm-amber.md): Slate + amber palette, hairline rail, type-led hero, motion budget. Preset: [`design-system-warm-amber.css`](./assets/design-system-warm-amber.css).
8. [Architecture & Patterns](./references/architecture-patterns.md): Domain modules, atomic transactions, SingleFlight SWR, idempotent webhooks, N+1/pagination discipline, data lifecycle without FK.
9. [Seed-First Data Law](./references/seed-first-law.md): Demo data only in deterministic, idempotent, env-gated seed scripts. Starter: [`seed-starter.ts`](./assets/seed-starter.ts).
10. [Env Single-Source & Sync Law](./references/env-config-sync.md): `config/env.manifest.json` contract + `bun run env:check`. Starters: [`env.manifest.json`](./assets/env.manifest.json), [`env-check.ts`](./assets/env-check.ts).
11. [Codebase Structure & Modularity Law](./references/codebase-structure-modularity.md): File map before typing, line budgets (component 250, route 150, util 200), no barrels, no cycles, `bun run structure:check`. Config: [`structure.config.json`](./assets/structure.config.json).
12. [Tech Stack & Tooling](./references/stack-tooling.md): Stack-agnostic adaptation on existing repos; lightest-to-heaviest greenfield selection (Astro → Vue 3 → Nuxt 3; Bun + Elysia/Hono + Drizzle ORM + Tailwind v4; Tauri v2 / Kotlin).
13. [Security & Compliance](./references/security-compliance.md): Anti-SSRF (`safeOutboundFetch`), anti-IDOR, anti-spoof IP (`resolveClientIp`), HMAC webhooks, PII hygiene, rate limiting.
14. [Auth, RBAC & Session](./references/auth-rbac-session.md): Server-session identity (`__Host-` cookie, argon2id), default-deny RBAC, tenant from membership, OAuth PKCE, multi-actor parity.
15. [Testing Strategy](./references/testing-strategy.md): Unit/integration/E2E pyramid, real DB rollback tests, ≥85% business / 100% security coverage, mandatory regression tests.
16. [Deployment & CI/CD](./references/deployment-cicd.md): `--frozen-lockfile`, immutable artifacts, `expand → migrate → contract`, graceful shutdown, tested rollback, post-deploy smoke tests.
17. [Observability & Incident Response](./references/observability.md): Structured JSON logs + `requestId`, `/healthz` vs `/readyz`, RED/USE metrics, audit logs, symptom alerts.
18. [Background Jobs & Queue](./references/background-jobs-queue.md): `FOR UPDATE SKIP LOCKED`, idempotent handlers, backoff + jitter, dead-letter, outbox pattern.
19. [Transactional Email](./references/transactional-email.md): Separate subdomain, SPF/DKIM/DMARC, queue + `email_log`, injection-safe escaping, bounce suppression.
20. [Modular i18n Localization](./references/modular-i18n.md): Domain-partitioned JSON locales, chunked loading, CLI helpers.
21. [Performance, Lighthouse 100 & SEO](./references/performance-lighthouse-seo.md): LCP < 1.2s, INP < 100ms, CLS = 0, semantic HTML5, JSON-LD, zero memory leaks.
22. [Android UI/UX & Resource Craft](./references/android-ui-ux-craft.md): Thumb-zone 60%, edge-to-edge, haptics, spring physics, <80MB RAM budget.
23. [Zero-Bug Engineering Lifecycle (0 to Done)](./references/zero-bug-lifecycle.md): 5-stage guide preventing 7 recurring bug classes.
24. [Frontend Architecture](./references/frontend-architecture.md): State ownership, composable contracts, error boundaries, shared Zod forms, native web APIs first.
25. [UX Interaction Design](./references/ux-interaction-design.md): Task flows, feedback time budgets, structural accessibility, first-run onboarding.
26. [Chrome Extensions (Manifest V3)](./references/chrome-extensions-mv3.md): MV3 service worker storage, `sidePanel`, `activeTab`, `offscreen`, CSP-safe iframes.
27. [AI / LLM Feature Integration](./references/ai-llm-integration.md): Prompt-injection boundaries, server-side tool auth, Zod output validation, SSE abort, token quotas, TOON payload compaction.
28. [Realtime Systems (SSE & WebSockets)](./references/realtime-websockets-sse.md): Handshake auth, heartbeats, backoff + jitter, multi-instance pub/sub.
29. [Billing, Subscriptions & Invoicing](./references/billing-subscriptions.md): Minor-unit integer money, monotonic state machine, idempotent checkout/refunds, ledger reconciliation.
30. [AI Agent Orchestration & Verification](./references/ai-agent-orchestration.md): Context-saving reading (*Manifest-First* + `rg -n` line-range), MCP-first live docs, parallel subagent tracks, human approval gates, and closed-loop browser (`390×844` / `1440×900`) verification.
31. [Execution Workflow DAG](./references/workflow-dag.md): Compiled `.icvs` dependency graph (`workflows/blueprint.icvs`) for agent execution order.
32. [Code Review & Mentoring](./references/code-review-mentoring.md): Risk-first review checklist, actionable feedback, AI/junior output review, and approve/request-changes standard.
33. [Decision Records (ADR/RFC-Lite)](./references/decision-records-adr.md): Trade-off record for one-way-door/architecture decisions with rollback/exit plan.
34. [Incident Response & Postmortem](./references/incident-postmortem.md): Severity triage, safe mitigation, runbook minimum, and blameless postmortem template.
35. [Stakeholder Communication](./references/stakeholder-communication.md): Acceptance criteria, status/risk updates, escalation, and non-technical handoff.

---

## 3. Core Engineering Laws (`SDB-01`–`SDB-12` Hard Gates)

Cite violated `SDB-*` IDs during self-review and audits. Every gate is mandatory unless explicitly out of scope for the Task Mode:

### Pillar 0: Senior Operating Model
- **`SDB-01` Context-Saving Read Before Write:** Read `docs/ui-manifest.json`, `config/env.manifest.json`, `structure.config.json`, `docs/progress.md`, and `package.json` first. Locate symbols with `rg -n` and read targeted line ranges—never dump whole files unnecessarily. Follow existing house patterns.
- **`SDB-02` Intent-to-Spec (Vibecoder Prompts):** For short/ambiguous prompts, write a **1-screen Mini-Spec** (actors, 3–5 flows, stack/style, assumptions/acceptance criteria) and ask **at most 2–3 questions** only for irreversible *one-way-door* decisions before coding. Record a mini trade-off/ADR for real architecture choices.
- **`SDB-03` Smallest Diff, Honest Verification & Checkpoint Commits:** No drive-by renames, reformats, or unrequested refactors. Reproduce → narrow → 1-line hypothesis → fix root cause → lock with regression test. Never hide bugs with empty `catch {}` or `@ts-ignore`. Report only commands actually run after the last edit, and commit each verified stage with Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
- **`SDB-04` Vibecoder-Safe Handoff:** Close every milestone with: (1) plain-language summary of what changed, (2) 30-second test steps + seed login, (3) missing `.env` keys from `env:check`, (4) checkpoint commit SHA, (5) risk/next decision (if any).

### Pillar I: Stack-Adaptable Architecture & Hygiene
- **`SDB-05` Stack & No-FK Integrity:** On existing repos, use the repo's runtime/framework/ORM idiomatically; never force-migrate working stacks. On greenfield, pick lightest-to-heaviest (`Static Astro` → `Astro + Vue islands` → `Vue 3 SPA` → `Nuxt 3 SSR`; `Bun + Elysia/Hono + Drizzle ORM + Tailwind v4`; `Rust` only for CPU hot paths; `Tauri v2` desktop; `Kotlin + Compose` Android). No DB foreign keys—enforce referential integrity in `db.transaction` with `FOR UPDATE` / atomic `UPDATE ... RETURNING` / `pg_advisory_xact_lock`.
- **`SDB-06` Single-Source Contracts & Modularity:** Demo data lives only in `src/server/db/seed*.ts` (never inline in UI/routes). All env vars derive from `config/env.manifest.json`. Strict modularity (<250–300 lines/file), direct imports (no `index.ts` barrels), zero circular deps, and ruthless dead-code deletion. UTC `timestamptz` (`+07:00` for Indonesian gateways) and minor-unit integers for money.

### Pillar II: Anti-Slop UI/UX & Mobile-First Taste
- **`SDB-07` UI Memory & Dual Mode:** Read `docs/ui-manifest.json` before touching UI and update it in the same commit (`bun run ui:check`). Declare a 1-line **Design Read** + **3 Dials** (`ENERGY / RHYTHM / MOTION`, 1–3). For existing UI reviews, use **After Mode** (`docs/ui-audit-NNN-YYYY-MM-DD.md`).
- **`SDB-08` Open Layout & Mobile-First:** Default is no box (whitespace → `1px` hairline → full-bleed band → well → card). `390px` mobile first: full-edge (`px-0`), thumb-zone actions, horizontal KPI rail, modal → [`BottomSheet.vue`](./assets/BottomSheet.vue), `≥44×44px` tap targets. Desktop public max `1240px`; app shell `w-full`.
- **`SDB-09` Anti-Slop Ban & Native Web First:** No purple/blue/pink neon gradients, no bare emojis (use [`<AppIcon>`](./assets/AppIcon.vue)), no card-in-card inception, no em dashes (`—`) or AI buzzwords (`Seamless`, `Revolutionary`, `Get Started`), no hardcoded display strings (use `$t(...)`), and no confirmation modals on reversible actions (use [`AppToast.vue`](./assets/AppToast.vue) + Undo). Prefer `<dialog>`, `popover`, container queries, and View Transitions.
- **`SDB-10` Closed-Loop Browser Gate:** Finish UI tasks with the **4-Block Delivery Gate** and verify in a real browser at **`390×844`** and **`1440×900`** (0 console errors, 0 failed network calls, no horizontal overflow).

### Pillar III & IV: Zero-Trust Security & Performance
- **`SDB-11` Auth, Tenant & Security Guardrails:** Server-derived opaque sessions (`__Host-` cookie, argon2id), default-deny RBAC, `tenantId` from session membership (never client body), CSRF/Origin checks, OAuth PKCE. For sensitive features write a 5-line threat model (asset/boundary/actor/abuse/mitigation). Use [`safeOutboundFetch`](./assets/safeOutboundUrl.ts), `resolveClientIp`, [`verifyWebhookHmac.ts`](./assets/verifyWebhookHmac.ts), [`apiClient.ts`](./assets/apiClient.ts), [`sanitize.ts`](./assets/sanitize.ts), [`inMemoryCache.ts`](./assets/inMemoryCache.ts), and modular i18n ([`split-locales.ts`](./assets/split-locales.ts), [`i18n-add.ts`](./assets/i18n-add.ts)).
- **`SDB-12` Performance & Observability Targets:** LCP < 1.2s, INP < 100ms, CLS = 0.00, Lighthouse ≥ 98–100, structured JSON logs + `requestId`, `/healthz` vs `/readyz`, and listener/timer cleanup in `onBeforeUnmount()`.

### Pillar V: Senior Judgment, Review & Incident Readiness
- **`SDB-13` Human Approval Gates & Risk-Based Verification:** Pause for explicit confirmation before destructive data actions, production deploys, secret rotation, or paid/external side effects. Match tests to blast radius (auth/money/tenant/migration = integration/regression, not happy-path only).
- **`SDB-14` Review, Decision & Incident Record:** For non-trivial/risky changes, apply the review checklist, record trade-offs as an ADR-lite when decisions are hard to reverse, and keep a runbook/postmortem path for production failures (owner, rollback, action items).

---

## 4. Zero-to-Production Apply Checklist

1. **Scaffold (Mode A):** Run `./scripts/init-project.sh /path/to/new-project` (or apply contracts idiomatically on existing repos) and copy required guardrails from `assets/` (`AppIcon.vue`, `icons/`, `BottomSheet.vue`, `AppToast.vue`, `useToast.ts`, `sanitize.ts`, `apiClient.ts`, `inMemoryCache.ts`, `safeOutboundUrl.ts`, `verifyWebhookHmac.ts`, `seed-starter.ts`, `env.manifest.json`, `env-check.ts`, `structure.config.json`, `structure-check.ts`, `ui-manifest.json`). For senior-process templates also use `adr-template.md`, `postmortem-template.md`, `runbook-template.md`, `pr-review-checklist.md`.
2. **Pre-Flight Gates (All Modes):**
   ```bash
   bun run typecheck
   bun test
   bun run ui:check
   bun run env:check --strict
   bun run structure:check
   ```
3. **Closed-Loop Browser Check (UI Changes):** Verify `390×844` & `1440×900` in a real browser (0 console errors, 0 failed network calls, no horizontal overflow).
4. **Checkpoint & Handoff:** Update `docs/progress.md`, commit the verified stage, and deliver the **Vibecoder-Safe Handoff**.
