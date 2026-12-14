# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Release notes on GitHub should be generated from commits (`gh release create --generate-notes`) and then verified/completed using the sections below.

## [1.25.3] - 2026-12-14

### Added
- **SLO/SLI & error budget:** [`references/observability.md`](references/observability.md) defines SLIs/SLOs per critical flow, error-budget policy, burn-rate alerting, and ownership/review; checklist updated.
- **Progressive delivery / release safety:** [`references/deployment-cicd.md`](references/deployment-cicd.md) adds dark launch, canary/ring and blue/green rollout, metric-gated promotion (SLO/SLI), defined auto-rollback/kill-switch triggers, and per-step verification.
- **API/schema contract compatibility:** [`references/deployment-cicd.md`](references/deployment-cicd.md) adds expand-contract rules (additive-by-default, versioned deprecation with usage measurement, DB expand→migrate→contract, additive event schemas, contract tests in CI).
- **Contract, property & performance tests:** [`references/testing-strategy.md`](references/testing-strategy.md) adds contract tests (OpenAPI/JSON Schema), property-based/fuzz testing for parsers/validators/money/state machines, load/stress/soak baselines (p95/p99, error rate), and evidence-based profiling.

### Changed
- **`SKILL.md`:** `SDB-12` references SLO/SLI+error budget; `SDB-13` requires staged, metric-gated rollout for risky changes.
- **Supply-chain hygiene:** [`references/security-compliance.md`](references/security-compliance.md) strengthened with routine dependency updates, secret scanning/push protection, and provenance/SBOM for higher-assurance releases.
- **Guide index:** [`references/index.json`](references/index.json) refreshed (triggers/purpose) for observability, testing, deployment, and security guides.

## [1.25.2] - 2026-12-14

### Added
- **NPM `postinstall` & accidental-install auto-cleanup:** [`package.json`](package.json) and [`bin/cli.mjs`](bin/cli.mjs) now automatically install into `.agents/skills/senior-dev-blueprint` (or `~/.agents/skills/` with `-g`) on `npm i @rasyiqi/senior-dev-blueprint`, with guards skipping repo dev, CI, `_npx` cache, and accidental local `$HOME` installs. When executed from a project's `node_modules/@rasyiqi/senior-dev-blueprint`, the CLI also cleans up the temporary dependency and empty `node_modules` leftovers.
- **README Bun usage:** [`README.md`](README.md) documents `bunx @rasyiqi/senior-dev-blueprint` alongside `npx`.

## [1.25.1] - 2026-12-14

### Changed
- **Testing quality signals:** expanded [`references/testing-strategy.md`](references/testing-strategy.md) with indicators beyond raw coverage: mutation score (mutation testing) for critical pure logic, requirement/acceptance-criteria coverage, defect escape rate, regression rate, and flaky test rate; updated merge gates/checklist and synced `SKILL.md`, `references/index.json`, and `README.md`.

## [1.25.0] - 2026-12-13

### Added
- **Application architecture styles, directory structures & long-term guardrails:** [`references/architecture-styles.md`](references/architecture-styles.md) adds a catalog of 12 application architecture styles, 8 project/directory structure styles, concrete directory trees for Vue/Bun, React/Next.js, SvelteKit, Go, Python/FastAPI, and Rust/Axum, legacy repo mapping, and long-term technical debt & scaling guardrails.
- **Per-project architecture blueprint:** [`assets/architecture-blueprint.md`](assets/architecture-blueprint.md) provides a 1-page `docs/architecture.md` template (copied by `scripts/init-project.sh`), added to `SDB-01` read-first and `references/memory-contract.md` project contracts.
- **Rule precedence & explicit waivers (`SDB-15`):** [`references/rule-precedence-waivers.md`](references/rule-precedence-waivers.md) defines the safety > security > data integrity > user intent > repo conventions > blueprint defaults > taste ladder, ceremony calibrated to blast radius, and a waiver protocol with owner/risk/expiry. Template: [`assets/blueprint-waivers.md`](assets/blueprint-waivers.md).
- **Verification evidence & baseline gates (`SDB-16`):** [`references/verification-evidence.md`](references/verification-evidence.md) defines `PASS / FAIL / NOT RUN / N/A`, baseline-first delta budgets for existing repos, browser/a11y/perf evidence, and the machine-readable `blueprint-handoff` block. Template: [`assets/verification-report.md`](assets/verification-report.md).
- **Brand-derived visual default (`SDB-17`):** [`references/style-library.md`](references/style-library.md) now defaults to `SIG-00` neutral foundation with a 5-line discovery brief before any `SIG-01+` preset or catalog style.
- **Memory contract (`SDB-18`):** [`references/memory-contract.md`](references/memory-contract.md) treats the repo as source of truth and agent/tool memory as an untrusted cache. Adds provenance, owner, review expiry, conflict resolution, secret/PII and prompt-injection bans, plus [`assets/memory-index.json`](assets/memory-index.json) and [`scripts/check-memory.ts`](scripts/check-memory.ts).
- **Machine-readable guide index:** [`references/index.json`](references/index.json) maps every guide to topic, canonical status, triggers, prerequisites, and generated sources; the validator now fails on missing, duplicate, or drifting entries.
- **Behavioral eval harness:** eval cases can carry weighted rubrics with required and forbidden evidence patterns. `bun scripts/run-evals.ts --prompt|--rubric|--grade|--grade-all` runs them; [`scripts/eval-lib.ts`](scripts/eval-lib.ts) is unit-tested and CI grades a fixture.
- **Adversarial evals:** added micro-change light path, rule-conflict precedence, baseline performance, prompt-injection resistance, honest evidence, brand-derived style, docs-before-guesswork, stale/conflicting memory, secret-memory refusal, and memory-injection cases. Suite is now 49 cases (41 positive, 8 negative; 21 with rubrics).
- **Agent-side security:** [`references/security-compliance.md`](references/security-compliance.md) §9 covers prompt injection from repo/tool content, MCP trust and least privilege, destructive-action approval, dependency provenance, secret/transcript hygiene, and agent output as a proposal until verified.
- **Documentation before guesswork:** `SDB-01`, [`references/engineering-judgment.md`](references/engineering-judgment.md) §5.1, and the `mcp_live_docs` workflow node now require consulting installed types/source, official docs, or a live MCP tool when uncertain, with a source citation or an `UNVERIFIED` label.
- **Scope floor and light path:** unrelated requests should not activate the skill; tiny reversible changes skip Mini-Spec/ADR/threat-model ceremony unless a risk boundary is touched.
- **Third-party credits:** [`CREDITS.md`](CREDITS.md) documents TOON (`@toon-format/toon`), InstructCanvas (`icvs-wasm`), the Agent Skills standard, the recommended stack, and the verification tooling referenced by the guides. Attribution is mirrored into plugin distributions.

### Changed
- **`SKILL.md`:** laws extended to `SDB-01`–`SDB-18`, adaptive router gains a memory/continuity route, Quick Navigation adds the memory contract, and the activation block documents the scope floor.
- **Execution DAG:** `workflows/blueprint.icvs` now includes `memory_contract` and a machine-readable handoff (12 nodes, 13 edges), recompiled into `references/workflow-dag.md`.
- **Performance guidance:** [`references/performance-lighthouse-seo.md`](references/performance-lighthouse-seo.md) separates greenfield absolute targets from existing-repo baseline/delta budgets and waiver handling.
- **AI orchestration:** [`references/ai-agent-orchestration.md`](references/ai-agent-orchestration.md) adds an uncertainty trigger, a source hierarchy, and explicit no-guess rules.
- **README:** nine pillars, updated repository counts, new documentation rows, and new prompts for uncertain answers, tiny changes, and durable memory.
- **CI:** runs `run-evals` and `check-memory` unit tests and grades the eval-34 fixture.
- **Version:** bumped to `1.25.0` across `SKILL.md`, `package.json`, plugin manifests, `evals/evals.json`, and `references/index.json`.

## [1.24.0] - 2026-12-13

### Changed
- **Adaptive work routing replaces fixed Task Modes:** `SKILL.md` and `workflows/blueprint.icvs` no longer force work into Modes A–E or require a `blueprint active: Mode X` declaration. The router now follows the surfaces the work touches (scaffold/stack, feature/data flow, UI/UX, bug/security, deploy/ops), lets routes overlap and change when evidence appears, and keeps context-lean guide loading plus every hard gate.
- **Build vs audit pass:** `references/ui-ux-craft.md` and `SDB-07` frame existing-UI review as a read-only audit pass with numbered findings, not a separate "After Mode".
- **Prompt playbook and plugin prompt:** `README.md` and `plugin.json` describe tasks directly instead of mode labels.
- **Evals:** eval-26 renamed to `ui-audit-and-delivery-gate`; eval-30 now asserts a one-line scope read without a fixed mode label.
- **Execution DAG:** now 11 nodes / 11 edges; the four mode nodes are replaced by one `adaptive_route` node.
- **Version:** bumped to `1.24.0` across `SKILL.md`, `package.json`, plugin manifests, and `evals/evals.json`.

### Removed
- Fixed Task-Mode router (A–E), the mode declaration lock, and `During`/`After` mode labels.

## [1.23.0] - 2026-12-13

### Added
- **Senior Judgment & Review guides:** `references/code-review-mentoring.md` (risk-first review priorities, actionable feedback format, AI/junior output review, approve/request-changes standard), `references/decision-records-adr.md` (ADR/RFC-lite, trade-off matrix, rollback/exit plan), `references/incident-postmortem.md` (severity triage, safe mitigation, runbook minimum, blameless postmortem), and `references/stakeholder-communication.md` (acceptance criteria, status/risk updates, saying no with alternatives, escalation, non-technical handoff).
- **Process templates:** `assets/adr-template.md`, `assets/postmortem-template.md`, `assets/runbook-template.md`, and `assets/pr-review-checklist.md`.
- **`SDB-13` Human Approval Gates & Risk-Based Verification:** agents must pause for explicit confirmation before destructive data/migrations, production deploys, secret rotation, paid/external side effects, or auth/tenant boundary changes; test depth must match blast radius.
- **`SDB-14` Review, Decision & Incident Record:** non-trivial/risky changes require the review checklist, ADR-lite for hard-to-reverse decisions, and a runbook/postmortem path for production failures.
- **Lightweight threat model** in `references/security-compliance.md` (asset, trust boundaries, actors, abuse cases, mitigations) for auth/money/PII/webhook/admin/tenant features.
- **Risk-based test matrix** in `references/testing-strategy.md` mapping auth/money/tenant/migration/integration/UI changes to minimum evidence.
- **Human approval gates** for MCP/CLI/browser tool actions in `references/ai-agent-orchestration.md`.
- **Eval coverage** for senior behavior: `eval-33` intent-to-spec, `eval-34` destructive-action approval gate, `eval-35` risk-first code review, `eval-36` incident stabilization + postmortem (suite now 36 cases).

### Changed
- **`references/engineering-judgment.md`:** added acceptance criteria/definition of done, mini trade-off/ADR record with blast radius/reversibility, explicit human approval gates, and a risk/next-decision item in the Vibecoder-Safe Handoff.
- **`references/observability.md` and `references/deployment-cicd.md`:** strengthen incident/postmortem flow, runbook minimum, and fast rollback decision criteria with template links.
- **`SKILL.md`:** Task-Mode router loads review/incident references for Modes C–E, Quick Navigation adds guides 32–35, and `SDB-02`/`SDB-04`/`SDB-11` are updated for acceptance criteria, approval gates, and threat modeling.
- **Execution DAG:** `workflows/blueprint.icvs` now includes `human_approval_gate` and `review_decision_record` nodes (14 nodes, 20 edges), compiled into `references/workflow-dag.md`.
- **`README.md`:** documents the new senior judgment/review/incident pillar and adds review, incident, and ADR prompts to the Vibecoder Prompt Playbook.
- **Version:** bumped to `1.23.0` across `SKILL.md`, `package.json`, `plugin.json`, plugin manifests, and `evals/evals.json`.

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
