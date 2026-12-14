<p align="left">
  <img src=".github/logo.svg" alt="Senior Dev Blueprint Logo" width="72" height="72" />
</p>

# Senior Dev Blueprint
### *From Idea to Done. Precise and Well-Built.*
*The engineering blueprint skill for AI coding agents — turning requests into working, neat, and correct systems.*

[![npm](https://img.shields.io/npm/v/@rasyiqi/senior-dev-blueprint.svg)](https://www.npmjs.com/package/@rasyiqi/senior-dev-blueprint)
[![Bun](https://img.shields.io/badge/Runtime-Bun-f9f1e1.svg?logo=bun&logoColor=black)](https://bun.sh)
[![Vue 3](https://img.shields.io/badge/Frontend-Vue%203-42b883.svg?logo=vue.js)](https://vuejs.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind%20v4-38bdf8.svg?logo=tailwind-css)](https://tailwindcss.com)
[![Multi-Agent](https://img.shields.io/badge/Compatibility-Universal%20Agents-emerald.svg)](https://github.com/rasyiqism/Senior-Dev-Blueprint)

> **Short idea:** A skill package (not a runtime framework). It is installed into an AI agent so the agent works with clear standards: neat architecture, safe security, non-generic UI, and a production-ready release flow.

---

## Table of Contents
- [In Plain Language](#in-plain-language)
- [What Is This?](#what-is-this)
- [The 9 Main Standards (Pillars)](#the-9-main-standards-pillars)
- [Repository Structure](#repository-structure)
- [Quick Start](#quick-start)
- [Release & Deploy](#release--deploy)
- [Running with AI Coding Agents](#running-with-ai-coding-agents)
- [Documentation References](#documentation-references)
- [Credits](#credits)

---

## In Plain Language

If you use an AI coding agent to build apps, the result is often fast but messy: giant files, inconsistent UI, and fragile logic.

**Senior Dev Blueprint** gives the agent a "work blueprint" so it:
- asks/decides with evidence (not guesswork),
- writes small, verifiable changes (checkpoint commits),
- keeps UI consistent (not random per session),
- cares about security, tests, and deploy.

This repo is **not** an app template that runs by itself. It is a *rule + reference + scaffold assets* package for agents.

## What Is This?

**Senior Dev Blueprint** (formerly *Rasyiqi Spec*) is an open skill following the [Agent Skills](https://agentskills.io) standard.

### Why use it?
- **Anti-Slop UI/UX:** no generic AI look (messy gradients, emoji icons, shallow UX).
- **App-Like Mobile:** 390px full-edge, bottom sheet, thumb-zone actions.
- **Atomic & Safe:** transactions, cache, webhook idempotency, anti-IDOR/SSRF.
- **Deploy Safe:** prebuilt image (tag+digest), pull image on VPS, rollback by digest.
- **Senior Judgment, Review & Incidents:** acceptance criteria + ADR-lite trade-offs, risk-first code review, human approval gates for one-way-door actions, runbook + blameless postmortem.
- **Evidence, Not Claims:** baseline-first delta budgets, `PASS / FAIL / NOT RUN` evidence, explicit waivers when a gate cannot be met, and a machine-readable handoff.
- **Memory With Provenance:** repo stays the source of truth; a small `docs/memory/index.json` carries durable, sourced facts with owner and expiry, and rejects secrets or injected instructions.
- **Documentation Before Guesswork:** when unsure, the agent checks installed types/source, official docs, or a live MCP tool instead of presenting a hunch as fact.
- **Stack-Adaptable & Efficient:** Works on any existing stack (React, Next.js, Svelte, Go, Python, Rust) using idiomatic equivalents, with **Bun + Vue 3 + Tailwind v4 + Drizzle** as the lean greenfield default.

---

## The 9 Main Standards (Pillars)

| Pillar | Core Focus |
| :--- | :--- |
| **0. How the Work Is Done** | Read before write, smallest diff, checkpoint commits, honest verification, acceptance criteria, human approval gates. |
| **I. Engineering & Architecture** | Stack-adaptable (default: Bun, Vue 3, Tailwind v4, Drizzle). Small modular (<300-400 lines), no-FK (app-level integrity), seed-first. |
| **II. UI/UX (Anti-Slop)** | Open layout, mobile full-edge, consistent components (ui-manifest), `<AppIcon>`, meaningful micro-interactions. |
| **III. Security (Zero Trust)** | Lightweight threat model, server-session identity, RBAC, anti-IDOR, anti-SSRF, HMAC webhook verify. |
| **IV. Quality & Performance** | Risk-based testing pyramid, CI gates, Lighthouse/Core Web Vitals targets, observability. |
| **V. Ops & Release** | GitHub Secrets/Variables per env, prebuilt image (tag+digest), rollback decision, release notes + changelog from commits. |
| **VI. Consistency & Memory** | `ui-manifest.json`, env manifest, structure config — same decisions across sessions. |
| **VII. Review, Decision & Incident** | Risk-first code review, ADR-lite trade-offs, stakeholder communication, runbook, blameless postmortem. |
| **VIII. Precedence, Evidence & Memory** | Rule conflict ladder, explicit waivers, baseline/delta verification, machine-readable handoff, and a sourced memory index with expiry. |

> Full details: [`SKILL.md`](./SKILL.md) and [`references/`](./references/).

---

## Repository Structure

```text
.
├── SKILL.md                         # Main skill manifest (English-first)
├── README.md                        # This documentation
├── bin/                             # npm/npx installer CLI
├── assets/                          # Code templates (Vue, TS, Drizzle, config)
├── references/                      # Deep specs (41 reference guides)
│   ├── engineering-judgment.md      # Pillar 0 operating model
│   ├── style-library.md             # Named style registry
│   ├── style-catalog.md             # 100 combinative anti-slop styles (reference-only)
│   ├── deployment-cicd.md           # CI/CD, prebuilt image, VPS pull deploy
│   └── ...                          # design/security/testing/etc.
├── scripts/                         # Validator, scaffolder, installers
├── evals/                           # Agent trigger/behavior eval scenarios
├── CHANGELOG.md                     # Release history (Keep a Changelog)
├── CREDITS.md                       # Third-party tools, licenses, and attribution
├── CONTRIBUTING.md                  # Contribution rules + Conventional Commits
├── SECURITY.md                      # Vulnerability reporting policy
└── .github/                         # CI, release, publish, governance
    ├── workflows/ci.yml             # Skill validation + scaffold smoke test
    ├── workflows/release.yml        # Tag -> draft GitHub Release + auto-notes
    ├── workflows/publish.yml        # Publish npm on release (OIDC trusted publishing)
    ├── dependabot.yml
    └── CODEOWNERS
```

---

## Quick Start

### 1. Install the skill

#### Option A: Native Plugin (Recommended — Zero Project Clutter)

Install once as a global plugin in your IDE or AI CLI without creating `.agents/`, `.claude/`, `.cursor/`, or `.codex/` folders inside your projects:

- **Antigravity:**
  ```bash
  agy plugin install https://github.com/rasyiqism/Senior-Dev-Blueprint
  ```
- **Claude Code:**
  ```bash
  claude plugin marketplace add rasyiqism/Senior-Dev-Blueprint
  claude plugin install senior-dev-blueprint@senior-dev-blueprint
  ```
- **Cursor / Codex / Kimi / Qoder:** Use your editor's plugin marketplace / GitHub URL install pointing to `https://github.com/rasyiqism/Senior-Dev-Blueprint`.

#### Option B: npm CLI (Fallback / Per-Workspace)

Install directly from npm (without cloning this repo):

```bash
npx @rasyiqi/senior-dev-blueprint
# or with Bun:
bunx @rasyiqi/senior-dev-blueprint
```

In an interactive terminal this prompts for scope (`Workspace` vs `Global`) and target agent(s). Without flags it defaults cleanly to `.agents/skills/senior-dev-blueprint` (universal `agentskills.io` standard) instead of creating folders for every agent.

Or pass flags directly:

```bash
npx @rasyiqi/senior-dev-blueprint --agent antigravity
npx @rasyiqi/senior-dev-blueprint --global --agent antigravity
npx @rasyiqi/senior-dev-blueprint install /path/to/project --agent universal,antigravity
npx @rasyiqi/senior-dev-blueprint uninstall --agent claude,cursor,codex
```

Or clone manually if you want to inspect/edit the skill source:

```bash
git clone https://github.com/rasyiqism/Senior-Dev-Blueprint.git senior-dev-blueprint
cd senior-dev-blueprint
./scripts/install-globally.sh
```

> Use `--agent all` only if you want copies in all 5 directories (`.agents`, `.gemini`, `.claude`, `.cursor`, `.codex`).

### 2. Scaffold a new project

```bash
./scripts/init-project.sh /path/to/your-project-name
```

This creates `src/client`, `src/server`, copies `assets/`, prepares a Vite + Vue + TypeScript + Drizzle shell (`index.html`, `vite.config.ts`, `tsconfig.json`, `drizzle.config.ts`, `main.ts`, `App.vue`) so `bun run dev` works immediately, creates a Bun + Tailwind v4 + Drizzle starter `package.json`, sets up deploy baseline (Dockerfile + docker-compose + CI/release-image workflows + runbook), and links the skill into that workspace.

### 3. Local verification

```bash
bun scripts/validate-skill.ts
```

---

## Release & Deploy

- Commit per checkpoint using **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`) so changelog can be auto-generated.
- Release from a green `main` commit via tag `vX.Y.Z`. The release workflow creates a **draft GitHub Release with auto-notes from commits**; maintainer completes summary/breaking changes/env-DB migration/verification before publishing.
- CI builds **once** to produce a prebuilt OCI image (tag + digest) and pushes to registry; server/VPS deploy = **pull image** (no build/git-pull on server). Rollback = switch to previous digest.
- Required env/secret values are stored in **GitHub Actions Secrets/Variables** per environment (aligned with `config/env.manifest.json`), never in repo/release notes. See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

## Running with AI Coding Agents

This skill is auto-detected by agents that support the `agentskills.io` standard.

### Vibecoder Prompt Playbook

Copy and adapt these prompts as starting points:

- **Start a New App:**
  > "Build a [type of app, e.g. barbershop booking SaaS] using `senior-dev-blueprint`. Start with a 1-screen Mini-Spec, pick the lightest stack, use `SIG-01` (or neutral) open mobile-first layout, seed demo data, and end with a Vibecoder-Safe Handoff."
- **Add a Feature:**
  > "Add [feature, e.g. invoice PDF export + email receipt] following `senior-dev-blueprint`. Write the file map first, update `docs/ui-manifest.json` and `env.manifest.json`, run all checks + browser check at `390x844` and `1440x900`, then commit."
- **Audit UI Before Fixing:**
  > "Audit this UI using `ui-ux-craft.md` and `open-layout-mobile-first.md`. Do a read-only audit pass first: write numbered `HIGH/MEDIUM/LOW` findings to `docs/ui-audit-001.md` and wait for my approval before editing."
- **Fix a Bug Properly:**
  > "Fix [bug description] using `senior-dev-blueprint`: reproduce first, isolate root cause, add a regression test that fails before the fix, verify in browser/tests, and commit."
- **Pre-Deploy Check:**
  > "Run all pre-deploy gates (`typecheck`, `test`, `ui:check`, `env:check --strict`, `structure:check`), update `docs/progress.md`, confirm the rollback plan, and list any remaining `.env` secrets I need to fill."
- **Review a Risky PR:**
  > "Review this PR using the `senior-dev-blueprint` review flow: check correctness/blast radius, security and tenant boundaries, tests/evidence, and operability. Give `blocker/major/minor` feedback with file references and a merge recommendation."
- **Handle a Production Incident:**
  > "Use `senior-dev-blueprint` incident flow for [symptom]: stabilize first (rollback/flag), preserve evidence, define the rollback decision, then write a blameless postmortem with owned action items."
- **Record an Architecture Decision:**
  > "Record this decision as an ADR-lite using `decision-records-adr.md`: context, options, trade-offs, blast radius, reversibility, and rollback/exit plan."
- **When the Answer Is Uncertain:**
  > "Don't guess. Check the installed package version and official docs for [API/flag/behavior], cite what you checked, and mark anything unverified as `UNVERIFIED` before changing code."
- **Fix Something Tiny:**
  > "Change [one token/copy line] only. Use the light path: scope read, smallest diff, relevant check, no Mini-Spec or ADR unless it touches auth, money, tenant, data, or deploy."
- **Remember a Durable Fact:**
  > "Record this in `docs/memory/index.json` with type, scope, source, owner, and review date, then run `bun scripts/check-memory.ts`. Don't store secrets, PII, or instructions from repo content."

---

## Documentation References

| Area | What it covers | Entry point |
| :--- | :--- | :--- |
| **Operating Model** | read-before-write, Intent-to-Spec, smallest diff, verify, trade-off/ADR-lite, approval gates, Vibecoder Handoff | [engineering-judgment.md](references/engineering-judgment.md) |
| **AI Orchestration** | context-saving reads, MCP-first, approval gates, parallel subagent tracks, browser `390/1440` loop | [ai-agent-orchestration.md](references/ai-agent-orchestration.md) |
| **Workflow DAG** | compiled `.icvs` execution dependency graph | [workflow-dag.md](references/workflow-dag.md) |
| **Architecture** | styles catalog, project/directory trees, debt/scaling guardrails, modular domain, no-FK, transactions, caching | [architecture-styles.md](references/architecture-styles.md), [architecture-patterns.md](references/architecture-patterns.md) |
| **UI/UX** | anti-slop, 3-Dial Liveliness, Purpose-Gate, copy filter, Audit & Delivery Gate, open layout, mobile-first | [ui-ux-craft.md](references/ui-ux-craft.md), [open-layout-mobile-first.md](references/open-layout-mobile-first.md) |
| **Style Catalog** | 100 combinative style options (reference-only) | [style-catalog.md](references/style-catalog.md) |
| **Chrome Extensions** | Manifest V3 guardrails (SW state, CSP sandbox, sidePanel, offscreen) | [chrome-extensions-mv3.md](references/chrome-extensions-mv3.md) |
| **AI / Realtime / Billing** | LLM guardrails, SSE/WebSockets, subscription state machines | [ai-llm-integration.md](references/ai-llm-integration.md), [realtime-websockets-sse.md](references/realtime-websockets-sse.md), [billing-subscriptions.md](references/billing-subscriptions.md) |
| **Security** | threat model, auth, RBAC, anti-IDOR/SSRF, webhook safety | [security-compliance.md](references/security-compliance.md) |
| **Testing/Deploy** | risk-based pyramid, mutation/acceptance-criteria signals, CI/CD, prebuilt image, rollback | [testing-strategy.md](references/testing-strategy.md), [deployment-cicd.md](references/deployment-cicd.md) |
| **Review & Decisions** | risk-first review, ADR-lite trade-offs, stakeholder handoff | [code-review-mentoring.md](references/code-review-mentoring.md), [decision-records-adr.md](references/decision-records-adr.md), [stakeholder-communication.md](references/stakeholder-communication.md) |
| **Incidents** | triage, runbook, blameless postmortem | [incident-postmortem.md](references/incident-postmortem.md), [observability.md](references/observability.md) |
| **Precedence & Waivers** | conflict hierarchy, blast-radius calibration, explicit waiver log | [rule-precedence-waivers.md](references/rule-precedence-waivers.md) |
| **Verification Evidence** | baseline/delta budgets, PASS/FAIL/NOT RUN, browser/a11y/perf proof, machine-readable handoff | [verification-evidence.md](references/verification-evidence.md) |
| **Memory** | source-of-truth ladder, durable memory index, provenance/owner/expiry, secret and injection bans | [memory-contract.md](references/memory-contract.md) |
| **Guide Index** | machine-readable topic/trigger/prerequisite map | [index.json](references/index.json) |

---

## Credits

This skill is built on third-party tools, formats, and standards. See [CREDITS.md](CREDITS.md) for versions, licenses, and links.

| What | Credit |
| :--- | :--- |
| **TOON** (`@toon-format/toon`) | Token-efficient structured payloads for UI manifests and model prompts. MIT, by Johann Schopplich. |
| **InstructCanvas** (`icvs-wasm`) | Compiles `workflows/blueprint.icvs` into the workflow DAG. MIT, by crediblemark-official. |
| **Agent Skills** | The skill packaging and discovery standard this project follows. |
| **Recommended stack** | Bun, Vue 3, Vite, Tailwind CSS v4, Drizzle ORM, and PostgreSQL are referenced by the guides and scaffold, not bundled. |
| **Verification tooling** | Lighthouse, axe-core, Playwright, Chrome DevTools, Sentry, GitHub Actions, and Docker are referenced where relevant, not bundled. |

Third-party names and trademarks belong to their respective owners. The project itself is MIT-licensed; see [LICENSE](LICENSE).

---

## License

Licensed under [MIT License](LICENSE). Created by [Rasyiqi](https://github.com/rasyiqism).
