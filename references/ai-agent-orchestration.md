# AI Agent Orchestration, Context Economy & Closed-Loop Verification

Modern AI coding agents have large context windows, parallel subagents, MCP servers, and real browser control. Without discipline, agents waste tokens reading whole files, guess stale APIs from memory, collide on concurrent edits, or report "done" without inspecting the rendered app.

---

## 1. Context-Saving Reading Protocol (Without Losing Accuracy)

Never dump entire directories or 500-line files into context when a targeted lookup suffices:

1. **Manifest-First:** Read project contracts first (`package.json`, `docs/ui-manifest.json`, `config/env.manifest.json`, `structure.config.json`, `docs/progress.md`). These ~1–3 KB files reveal existing components, env keys, and current state immediately. For large UI manifests, run `bun run ui:check --toon` (or `bun scripts/ui-manifest.ts --toon`) to read components and pages in compact TOON format.
2. **Search-First + Line-Range Reads:** Use `rg -n "symbolName"` or `rg -n "^export "` to locate definitions and callers, then read only the relevant 50–120 line window (`StartLine`–`EndLine`).
3. **Diff-First Debugging:** Start with `git status` and `git diff --stat` (or `git log -n 5 --stat`) before reading untouched modules.
4. **Subagent Context Isolation:** Delegate broad codebase exploration or multi-file log searches to a read-only **Research Subagent**. Require it to return a 5–10 line summary with exact `file:line` references so raw search output never pollutes the main agent's context.
5. **Stable Prompt Prefix:** Keep static contracts (`SKILL.md`, project manifests) at the start of context in a consistent order so provider prompt caching hits on subsequent turns.

---

## 2. MCP-First & Live-Docs Rule

When MCP servers or live workspace tools are connected, **query live truth instead of guessing from training weights**:

- **Library / Framework Docs:** Use docs MCP (e.g., Context7) or inspect installed types in `node_modules/` + `package.json` versions before writing framework-specific APIs.
- **Database & Infra:** Use DB/cloud MCPs (e.g., Neon, Supabase, Vercel, Cloudflare) for schema inspection, logs, and deployment status when available.
- **Browser & Runtime:** Use Chrome DevTools / browser automation MCP for DOM, computed styles, LCP/CLS, console, and network verification.
- **Fallback:** If no MCP is available, verify against installed package versions and official docs—never invent flags, config keys, or SDK methods.

### Human approval gates (tool actions)

MCP/CLI/browser power does not remove responsibility. Before taking a one-way-door action, pause and get explicit confirmation:

- **Destructive data:** delete/drop/truncate/overwrite production data, destructive migration, mass update.
- **Deploy/release/infra:** production deploy, DNS/domain/TLS changes, secret rotation/revocation.
- **External side effects:** real payment/refund, mass email/SMS, third-party writes with cost or user impact.
- **Security boundary:** changing auth/RBAC/tenant rules, CORS/origin allowlists, webhook trust.

When pausing: state the action, blast radius, rollback, and the exact confirmation needed. Prefer read-only inspection first.

---

## 3. Parallel Subagent & Worktree Playbook

For multi-file features (Mode B), split independent work into non-overlapping tracks instead of grinding sequentially:

| Track | Scope & Ownership | Outputs |
| :--- | :--- | :--- |
| **Backend Track** | DB schema, migrations, repositories, services, API routes, unit/concurrency tests | Tested server modules + updated `env.manifest.json` (if new keys) |
| **Frontend Track** | Composables, UI components, views, `docs/ui-manifest.json`, i18n locale keys | Modular UI components + updated manifest & locales |
| **Verifier Track** | Static gates (`typecheck`, `test`, `ui:check`, `env:check`, `structure:check`) + browser loop | Passing gate log + visual/console evidence |

### Non-Negotiable Parallelism Rules
- **Disjoint File Ownership:** Never let two agents edit the same file concurrently. Shared contracts (Zod DTOs, API types, `ui-manifest.json` schema) are agreed first or owned by one track.
- **Isolated Workspaces for Concurrent Writers:** Use branched/shared workspaces (`worktree`) when two writers edit different modules simultaneously; readers/verifiers can share the parent workspace.
- **Single Integration Gate:** After all tracks finish, run the full verification suite on the merged tree before creating the checkpoint commit.

---

## 4. Closed-Loop Browser & Vision Verification

For any task that touches UI, CSS, layout, or client routing, **"build passed" is not done**:

1. Start the local dev/preview server.
2. Open the app in a real browser at **both** viewports:
   - **Mobile:** `390×844` (check full-edge `px-0`, bottom sheet, `≥44px` tap targets, horizontal KPI rail, zero horizontal overflow).
   - **Desktop:** `1440×900` (check container cap `≤1240px` for public pages or `w-full` for app shell, hairline alignment, contrast).
3. Inspect:
   - **Console errors / uncaught rejections:** must be `0`.
   - **Network responses:** no unexpected `4xx`/`5xx` or broken asset `404`s.
   - **Interactive states:** test at least 1 primary user flow (submit form, toggle theme, open drawer/modal, empty/error state).
   - **Visual check (vision/screenshot):** verify no clipped text, overlapping sticky bars, or broken contrast.
4. Fix any defect found and **re-verify** before reporting completion.

---

## 5. Execution DAG & Tooling Integration

The canonical execution order for this skill is defined in [`workflows/blueprint.icvs`](../workflows/blueprint.icvs) and compiled via `icvs-wasm` (`bun scripts/sync-icvs.ts`) into [`references/workflow-dag.md`](./workflow-dag.md). Keep end-user skill consumers zero-dependency by committing compiled Markdown outputs and verifying sync in CI (`bun scripts/sync-icvs.ts --check`).
