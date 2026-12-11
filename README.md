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
- [The 7 Main Standards (Pillars)](#the-7-main-standards-pillars)
- [Repository Structure](#repository-structure)
- [Quick Start](#quick-start)
- [Release & Deploy](#release--deploy)
- [Running with AI Coding Agents](#running-with-ai-coding-agents)
- [Documentation References](#documentation-references)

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
- **Stack-Adaptable & Efficient:** Works on any existing stack (React, Next.js, Svelte, Go, Python, Rust) using idiomatic equivalents, with **Bun + Vue 3 + Tailwind v4 + Drizzle** as the lean greenfield default.

---

## The 7 Main Standards (Pillars)

| Pillar | Core Focus |
| :--- | :--- |
| **0. How the Work Is Done** | Read before write, smallest diff, checkpoint commits, honest verification. |
| **I. Engineering & Architecture** | Stack-adaptable (default: Bun, Vue 3, Tailwind v4, Drizzle). Small modular (<300-400 lines), no-FK (app-level integrity), seed-first. |
| **II. UI/UX (Anti-Slop)** | Open layout, mobile full-edge, consistent components (ui-manifest), `<AppIcon>`, meaningful micro-interactions. |
| **III. Security (Zero Trust)** | Server-session identity, RBAC, anti-IDOR, anti-SSRF, HMAC webhook verify. |
| **IV. Quality & Performance** | Testing pyramid, CI gates, Lighthouse/Core Web Vitals targets, observability. |
| **V. Ops & Release** | GitHub Secrets/Variables per env, prebuilt image (tag+digest), release notes + changelog from commits. |
| **VI. Consistency & Memory** | `ui-manifest.json`, env manifest, structure config — same decisions across sessions. |

> Full details: [`SKILL.md`](./SKILL.md) and [`references/`](./references/).

---

## Repository Structure

```text
.
├── SKILL.md                         # Main skill manifest (English-first)
├── README.md                        # This documentation
├── bin/                             # npm/npx installer CLI
├── assets/                          # Code templates (Vue, TS, Drizzle, config)
├── references/                      # Deep specs (27 reference guides)
│   ├── engineering-judgment.md      # Pillar 0 operating model
│   ├── style-library.md             # Named style registry
│   ├── style-catalog.md             # 100 combinative anti-slop styles (reference-only)
│   ├── deployment-cicd.md           # CI/CD, prebuilt image, VPS pull deploy
│   └── ...                          # design/security/testing/etc.
├── scripts/                         # Validator, scaffolder, installers
├── evals/                           # Agent trigger/behavior eval scenarios
├── CHANGELOG.md                     # Release history (Keep a Changelog)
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

Prompt example:
> "Build a multi-tenant e-commerce SaaS with an admin dashboard. Use senior-dev-blueprint standards. Make the UI professional and mobile-app-like."

What the agent should do:
1. Read `SKILL.md` (Pillar 0 first).
2. Apply architecture/UI/security rules from `references/`.
3. Use starter assets from `assets/` instead of inventing from scratch.
4. Work in checkpoint commits with honest verification.

---

## Documentation References

| Area | What it covers | Entry point |
| :--- | :--- | :--- |
| **Operating Model** | read-before-write, smallest diff, verify, checkpoint commit | [engineering-judgment.md](references/engineering-judgment.md) |
| **Architecture** | modular domain, no-FK, transactions, caching | [architecture-patterns.md](references/architecture-patterns.md) |
| **UI/UX** | anti-slop, 3-Dial Liveliness, Purpose-Gate, copy filter, Audit & Delivery Gate, open layout, mobile-first | [ui-ux-craft.md](references/ui-ux-craft.md), [open-layout-mobile-first.md](references/open-layout-mobile-first.md) |
| **Style Catalog** | 100 combinative style options (reference-only) | [style-catalog.md](references/style-catalog.md) |
| **Chrome Extensions** | Manifest V3 guardrails (SW state, CSP sandbox, sidePanel, offscreen) | [chrome-extensions-mv3.md](references/chrome-extensions-mv3.md) |
| **AI / Realtime / Billing** | LLM guardrails, SSE/WebSockets, subscription state machines | [ai-llm-integration.md](references/ai-llm-integration.md), [realtime-websockets-sse.md](references/realtime-websockets-sse.md), [billing-subscriptions.md](references/billing-subscriptions.md) |
| **Security** | auth, RBAC, anti-IDOR/SSRF, webhook safety | [security-compliance.md](references/security-compliance.md) |
| **Testing/Deploy** | test pyramid, CI/CD, prebuilt image, rollback | [testing-strategy.md](references/testing-strategy.md), [deployment-cicd.md](references/deployment-cicd.md) |

---

## License

Licensed under [MIT License](LICENSE). Created by [Rasyiqi](https://github.com/rasyiqism).
