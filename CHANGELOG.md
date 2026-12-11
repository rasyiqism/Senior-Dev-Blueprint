# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Release notes on GitHub should be generated from commits (`gh release create --generate-notes`) and then verified/completed using the sections below.

## [Unreleased]

### Added
- (add unreleased items here)

## [1.22.0] - 2026-12-11

### Added
- **ICVS Execution DAG (`workflows/blueprint.icvs` + `scripts/sync-icvs.ts`):** Added InstructCanvas DAG source compiled via `icvs-wasm` (`devDependencies`) into `references/workflow-dag.md`, with `icvs:check` CI verification and zero native binary requirement for end-users.
- **AI Agent Orchestration & Verification (`references/ai-agent-orchestration.md`):** Added context-saving reading protocol (Manifest-First, `rg -n` line-range reads, subagent context isolation), MCP-first live docs rule, parallel subagent tracks, and closed-loop browser verification (`390×844` & `1440×900`).
- **Vibecoder Intent-to-Spec & Safe Handoff (`references/engineering-judgment.md` §16–§17):** Added 1-screen Mini-Spec translator (max 2–3 one-way-door questions) and plain-language 4-point milestone handoff.
- **Cross-Agent Session Memory (`assets/scaffold/docs/progress.md`):** Added `Session Handoff` header for seamless handoffs across Antigravity, Claude Code, Cursor, and Codex.
- **TOON Payload Compaction (`references/ai-llm-integration.md` §7):** Added guidance on Token-Oriented Object Notation for uniform tabular LLM payloads (~30–60% token savings).
- **Vibecoder Prompt Playbook & Evals (`README.md`, `evals/evals.json`):** Added copy-paste Task-Mode prompts and `eval-30`–`eval-32`.

### Changed
- **Context-Lean `SKILL.md`:** Refactored `SKILL.md` from ~55 KB to ~15 KB as a Task-Mode Router (Modes A–E) with Mermaid DAG while preserving all 31 reference guides and contracts.

## [1.21.0] - 2026-12-11

### Added
- **Multi-Agent Native Plugin Support (Plugin-First):** Added plugin manifests for Antigravity (`plugin.json`), Claude Code (`.claude-plugin/`), Codex CLI (`.codex-plugin/`, `.agents/plugins/`), Cursor (`.cursor-plugin/`), Kimi (`.kimi-plugin/`), and Qoder (`.qoder-plugin/`), plus `assets/logo.svg` for Marketplace bundling.
- Added `scripts/sync-plugin-skills.ts` (`--check` in CI) to mirror the root skill payload into `skills/senior-dev-blueprint/` without bloating the npm tarball.
- Added plugin manifest & version-sync validation in `scripts/validate-skill.ts`.

## [1.20.0] - 2026-12-11

### Changed
- **Installer (`bin/cli.mjs`):** Default non-interactive installs now target only `.agents/skills/senior-dev-blueprint` (universal `agentskills.io` standard) instead of creating `.claude`, `.cursor`, `.codex`, `.gemini`, and `.agents` all at once.

### Added
- Interactive scope & agent picker when running `npx @rasyiqi/senior-dev-blueprint` in a TTY.
- `--agent <names>` (`universal`, `antigravity`, `claude`, `cursor`, `codex`, `all`), `--yes`, and `uninstall` / `clean` commands in `bin/cli.mjs`.

## [1.19.2] - 2026-12-11

### Added
- Add brand SVG logo (`.github/logo.svg`) embedded in `README.md` and `1280×640` GitHub social preview asset (`.github/social-preview.png`).

## [1.19.1] - 2026-12-11

### Changed
- Clarify greenfield stack selection from lightest to heaviest by resource budget and SEO (`Static Astro` → `Astro + @astrojs/vue islands` → `Vue 3 SPA` → `Nuxt 3 SSR`; `Bun + Elysia/Hono` with `Rust` for CPU-bound hot paths), while always honoring explicit user or existing repo stack choices first (`SKILL.md`, `references/stack-tooling.md`).

## [1.19.0] - 2026-12-11

### Changed
- Upgrade skill to be **stack-agnostic on existing repos**: respect the repository's existing runtime, framework, and ORM while keeping **Bun + Vue 3 + Tailwind v4 + Drizzle** as the greenfield default (`SKILL.md`, `README.md`, `references/stack-tooling.md` §0 Stack-Agnostic Adaptation Matrix).

### Added
- `eval-29-stack-agnostic-existing-repo` in `evals/evals.json`.

## [1.18.0] - 2026-12-11

### Added
- UI/UX Anti-Slop filter upgrades (`references/ui-ux-craft.md`, `references/ux-interaction-design.md`, `SKILL.md`): Purpose-Gate with dose caps and 1-line justification, Design Read + 3-Dial Liveliness (`ENERGY / RHYTHM / MOTION`), anti-slop copywriting & template bans (em dash, generic CTAs, AI buzzwords, fabricated claims), Dual Mode (`During` vs `After` numbered audit), and mandatory 4-block Delivery Gate (`PASS/FAIL` + click-through evidence).
- Modern Web Platform & Browser Verification patterns (`references/frontend-architecture.md`, `references/performance-lighthouse-seo.md`, `references/engineering-judgment.md`): native Web APIs first, Baseline fallback policy, SSR safety, transitional state locking, `<iframe sandbox>` previews, main-thread `rAF`/`scheduler.yield()` batching, real-browser check flow, computed-style inspection, logpoints, and `keepWhen`/`dropWhen` modernization rubric.
- New domain reference guides: `references/chrome-extensions-mv3.md`, `references/ai-llm-integration.md`, `references/realtime-websockets-sse.md`, and `references/billing-subscriptions.md`.
- Automated WCAG AA contrast checks (light `tokens.colors` + `.dark` CSS tokens), copy-slop/outline heuristic scanning in `scripts/ui-manifest.ts`, unit tests (`scripts/ui-manifest.test.ts`), evals runner (`scripts/run-evals.ts`), and `ui:check` + evals verification in `.github/workflows/ci.yml`.
- 3 new eval cases (`eval-26` through `eval-28`) in `evals/evals.json`.

## [1.17.6] - 2026-12-11

### Fixed
- Translate remaining Indonesian CLI output strings in `scripts/ui-manifest.ts` to English.

## [1.17.5] - 2026-12-11

### Changed
- Complete the English-first conversion: all `references/*.md` guides, starter assets, scripts, scaffold samples, and eval prompts are now written in English.
- Fix stale in-document anchors after heading translation (`architecture-patterns.md`, `auth-rbac-session.md`).

## [1.17.4] - 2026-12-11

### Changed
- Convert skill to English-first: `SKILL.md` and `README.md` rewritten in English; reference docs normalized with English headings/labels for consistent agent triggering.

## [1.17.3] - 2026-12-11

### Changed
- Switch npm publish workflow to GitHub Actions OIDC trusted publishing (no npm token).

## [1.17.2] - 2026-12-11

### Changed
- Publish npm package under `@rasyiqi` organization scope (was `@rasyiqism`).

## [1.17.1] - 2026-12-11

### Fixed
- Republish release as `1.17.1` after npm rejected `1.17.0` as a previously staged/conflicting version (no package content change from 1.17.0 intent).

## [1.17.0] - 2026-12-10

### Added
- Engineering rule: commit at every verified checkpoint (small, isolated, Conventional Commits) so history stays reviewable and release changelogs can be auto-generated.
- Release/deploy rule: build with the CI provider the user owns (default GitHub Actions), produce a prebuilt OCI image once (tag + digest), and deploy server/VPS by pulling the built image (no build/git-pull on the server).
- Operations rule: store required CI/CD/production env values in GitHub Actions Secrets/Variables per environment, aligned with `config/env.manifest.json`; never commit secret values.
- Release rule: GitHub releases require complete notes and auto-generated changelog from commits, verified before publish.
- Repo governance/templates: `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`, CODEOWNERS, Dependabot, release workflow, and npm publish workflow.
- Scaffold deploy baseline: `Dockerfile`, `.dockerignore`, `docker-compose.yml`, CI/release-image workflow templates, and release/runbook docs templates.
- Evals covering checkpoint commits, dead-file cleanup, GitHub Secrets/Variables, prebuilt VPS image deploys, and release-note/changelog flow.
- Style catalog reference: 100 kombinatif anti-slop UI styles (reference-only, not as detailed as SIG-01).

### Changed
- README and deployment/env/engineering references updated to document the checkpoint, secrets, prebuilt-image, and release flow.

## [1.16.0] - 2026-05-07

### Added
- npm package installer CLI (`npx @rasyiqism/senior-dev-blueprint`) and publish payload validation.

### Changed
- Skill renamed/published as `senior-dev-blueprint`.

[Unreleased]: https://github.com/rasyiqism/Senior-Dev-Blueprint/compare/v1.17.5...HEAD
[1.17.5]: https://github.com/rasyiqism/Senior-Dev-Blueprint/compare/v1.17.4...v1.17.5
[1.17.4]: https://github.com/rasyiqism/Senior-Dev-Blueprint/compare/v1.17.3...v1.17.4
[1.17.3]: https://github.com/rasyiqism/Senior-Dev-Blueprint/compare/v1.17.2...v1.17.3
[1.17.2]: https://github.com/rasyiqism/Senior-Dev-Blueprint/compare/v1.17.1...v1.17.2
[1.17.1]: https://github.com/rasyiqism/Senior-Dev-Blueprint/compare/v1.16.0...v1.17.1
[1.17.0]: https://github.com/rasyiqism/Senior-Dev-Blueprint/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/rasyiqism/Senior-Dev-Blueprint/releases/tag/v1.16.0
