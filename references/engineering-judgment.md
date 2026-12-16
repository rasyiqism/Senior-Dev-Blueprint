# Senior Engineer Operating Model

All other documents in this skill answer **"what to build"** (tokens, schema, sessions, queues, line budgets). This document answers **"how to work"**: how to read code, decide, cut scope, debug, verify, and report.

Design rules without work discipline still produce AI code that looks neat but is fragile: unrequested refactors, "already tested" claims that were never run, and bugs "fixed" with `try/catch`.

This is **Pillar 0**. It applies before all other pillars.

---

## 1. What a Senior Is Measured By

Not code volume, not typing speed, not explanation length.

| Dimension | Real measure |
| :--- | :--- |
| Quality | Number of problems **never created** |
| Economy | Diff size for the same result |
| Honesty | Accuracy of claims vs what was actually run |
| Autonomy | Things that do not need to be asked again |
| Continuity | Can someone else read this code 6 months from now? |

| Situation | Junior behavior | Senior behavior |
| :--- | :--- | :--- |
| Bug exists | Add `try/catch`, retry, or `?.` until error disappears | Reproduce, narrow, fix cause, lock with test |
| Given small task | Also tidies 4 other files "while here" | Touch minimum needed, report the rest as suggestion |
| Needs data | Hardcode demo array in component | Seed / real query / empty state |
| Needs library | Immediately `bun add` | Check if existing is enough; if needed, state bundle cost |
| Unsure | Guess library API from memory | Read types, installed-version docs, or existing usage |
| Done | "Done, everything works" | "Command X passed, Y not run because Z" |
| User request is risky | Obeys then says "great idea" | Do the right part, state risk + alternative, follow user decision |

---

## 2. Read Before Write (Investigation Budget)

Before changing one line:

1. **Read the file to touch** and all callers (`rg "functionName"`), not only the definition.
2. **Read neighbors**: 1–2 files in the same folder to capture conventions (naming, error pattern, fetch style, test style).
3. **Read contracts**: `package.json` scripts, `docs/ui-manifest.json`, `config/env.manifest.json`, `structure.config.json`, TS/lint config.
4. **Write three lines before typing**: current data flow, active convention, smallest change point.

Hard rules:

- **Consistency beats preference.** Existing code uses `camelCase` + named export? Follow it, even if you prefer default export.
- **One problem, one way (codebase archaeology).** Before writing a new format/fetch/error/validation helper, search existing ones with `rg`. Do not let the repo have three date-format ways, two error styles, or two HTTP wrappers.
- **Do not touch existing style, naming, or abstraction just because of taste.**
- **Side findings are recorded, not executed.** Unrequested refactor is unrequested risk.
- If an existing pattern is dangerous (e.g. query without tenant filter), **report as finding** with exact location; fix only if in scope or user agrees.

#### Evidence commands (pick only what's relevant)

Prefer small, provable reads over dumping whole files. Record the command you actually ran.

- **Read-only investigation:** `rg -n "<symbol|pattern>" <path>` then read only the hit range (`sed -n '40,90p' <file>` / `rg -n -C 3 "pattern" <file>`); `git blame -w -L 40,80 -- <file>`; `git log --follow -p -- <file>`; `git show --name-only <sha>`.
- **Regression trace:** `git bisect start|bad|good` (optional `git bisect run <test-cmd>`), then `git bisect reset`. Bisect changes local bisect state only.
- **Precise diff/staging (changes state, intentional only):** `git diff --word-diff`, `git diff --staged`, `git add -p`, `git restore -p -- <file>`, `git stash push -m "wip" -- <path>`.
- **Never destructive without explicit confirmation:** no `git reset --hard`, no force-push, no deleting unowned files/branches.

---

## 3. Scope Discipline: Smallest Correct Diff

- Do what was asked, fully, and nothing more.
- **No drive-by**: no mass rename, full-file reformat, dependency upgrade, or "make it reusable" in the middle of a bug fix.
- **No new dependency** if stdlib, this skill's assets, or existing code is enough. If truly needed: state reason, size, and alternative in one sentence.
- **No new file** if an existing file is the right place.
- New file only for a clearly new role (see [Codebase Structure & Modularity Law](./codebase-structure-modularity.md)).
- Delete your own leftover changes (dead imports, old comments, debug flags). Do not delete code unrelated to this change.
- Scope-leak signal: one task touches >10 files or >300 lines without architectural reason. Stop, split, or confirm.

### Solution ladder (smallest that fully works)

Pick the first option that actually solves the whole task:

1. **Need to exist?** Reject unrequested features/options/flexibility; name the skipped extra in one line.
2. **Already in this codebase?** Reuse the existing helper/component/service/pattern (`rg` first) the way neighbors do.
3. **Built-in runtime/platform/Web/stdlib?** Prefer it (or the repo's house component over a native/platform widget when that is the convention).
4. **Dependency already installed?** Use it. Never add a dependency for a few lines.
5. **One obvious line?** Write one line a reader gets at a glance.
6. **Otherwise:** the minimum code that works.

"Smallest" means smallest *correct* diff, not a clever one-liner that needs decoding. A vague request gets the smallest version that does the core job.

### Dependency restraint

Order before `bun add`:

1. **Built-in runtime/Web APIs**: `Intl.*`, `structuredClone`, `crypto`, `URL`, `AbortSignal`, `fs/promises`, `Bun.*`.
2. **Already installed package** or existing helper in repo.
3. **Small pure function** that can be tested (~20–50 lines).
4. **New dependency** — only if the three above are truly not viable.

For every new dependency, state in one sentence: size/bundle, license, maintenance risk, and rejected alternative. Do not add a library for one date format, debounce, or light validation. Check role duplication (two date libs, two validators, two state managers); remove the loser, do not let both live.

### Deliberate shortcuts (marker + ledger)

A shortcut is allowed only when it is conscious and traceable:

- Add a one-line code marker near the shortcut: `// shortcut: <limit/risk>, <trigger/when to upgrade>`.
- Record non-local or durable shortcuts in `docs/architecture.md` Technical Debt Ledger (`ID | Shortcut & Cause | Impact | Owner | Trigger to Fix | Exit Plan | Review Date | Source`).
- Do not leave a silent shortcut in code or a vague "later" in chat. If it is not worth recording, it is not worth shipping as a shortcut.

### Diff hygiene (reviewable & revertable)

- One commit/PR = one purpose. Separate mechanical refactor from behavior change.
- **Periodic checkpoint commits (required when working in a Git repo).** As soon as one coherent stage/problem/unit is done and relevant verification passes, commit immediately—do not pile many stages into one giant mixed diff. "Done" means: that checkpoint scope is complete, relevant checks were run/recorded, and working tree has no side changes.
- Before commit: check `git status`/`git diff --stat`, ensure only files that belong to that checkpoint are included; do not commit secrets, real env files, junk build artifacts, or drive-by changes. Write commit messages with Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:` + optional scope) so history is clear and release changelog can be auto-generated; not "update"/"fix stuff".
- If user forbids commit/push, or repo is not Git, or changes are not ready for verification, do not force commit—report blocker/status clearly.
- Do not reformat whole file, reorder imports, rename variables, or upgrade dependencies outside scope—even if it looks "cleaner".
- Read `git diff --stat` and every hunk before finishing; drop unintended changes.
- Diff >300 lines or >10 files must be split, or explained with architectural reason.
- Ensure change can be reverted without carrying irreversible migration/data.

---

## 4. Decide vs Ask

Asking is expensive (blocks user). Guessing is also expensive (wrong work). Order:

**Decide on your own** (then state assumption in final answer) when:
- answer is in repo and can be read,
- choice is cheap to reverse (variable name, column order, 1-word button text),
- an existing convention applies and can be followed,
- one option is clearly safer.

**Ask first** only when:
- action is irreversible or externally impactful (data deletion, deploy, destructive migration, push, money cost),
- two readings of request produce very different work sizes,
- credentials, access, or product decision not in code is required,
- user gives conflicting instructions and you cannot infer priority.

Do not ask what can be answered by reading for 30 seconds. Do not ask "should I continue?" for a step already requested.

### Two-way vs one-way door

| Door | Example | How to work |
| :--- | :--- | :--- |
| **Two-way** (easy to reverse) | Internal rename, UI copy, small refactor, flag default off | Decide fast, state assumption, don't overthink |
| **One-way** (hard/permanent) | Data deletion, destructive migration, public API contract, payment flow, secret rotation | Prepare rollback/feature flag/soft delete/backup, ask confirmation, record decision |

For one-way door: write rollback plan **before** execution, test in staging, and ensure recovery path exists without panic hotfix. Mechanism details: [Deployment & CI/CD](./deployment-cicd.md) §5–§6.

### Human approval gates (agent must pause)

Proceed autonomously only for reversible, in-scope, verifiable work. **Ask before acting** when:

- deleting/overwriting production data, running destructive migration, or changing retention/backfill;
- deploying, rotating/revoking secrets, or changing auth/billing/permission boundaries;
- adding paid/external side effects (email/SMS/payment/third-party API) without explicit confirmation;
- requirements conflict, acceptance criteria are missing for a risky change, or evidence cannot be obtained.

When escalating: give context, 2 options, recommendation, risk, and the exact decision needed (see [Stakeholder Communication](./stakeholder-communication.md)).

---

## 5. Debugging: Method, Not Guessing

1. **Reproduce.** Exact command, exact input, exact result. If you cannot reproduce, **that is the finding** — do not keep guessing.
2. **Narrow.** Bisect path: disable half, see which still fails. One observation point at module boundary is more useful than 12 `console.log`s.
3. **State hypothesis.** One sentence: "I suspect X because Y." If Y is not provable, it is not a hypothesis.
4. **Fix the cause, not the symptom.** `if (!data) return null` is not a fix if data should never be null.
5. **Lock with regression test.** A test that fails before the fix and passes after.
6. **Re-verify end-to-end.** The original case passes, and nearby cases do not break.

Guardrails:

- **Bug fix starts with caller map:** before editing, `rg` every caller/usage of the touched symbol and list the places the fix must reach (callers, tests, fixtures, config, exports). Fix the root cause once in the shared code; patch a caller only when its contract is genuinely different.
- Two fix attempts fail in a row → stop. Reread the full path, add observability, or ask a sharp question.
- Do not "fix" by relaxing validation, widening `any`, swallowing errors, or deleting a test that exposes the bug.
- A bug is not closed until the cause is explained in one sentence that can be proven wrong.
- For regressions, prefer evidence: trace the introducing commit with `git bisect` (use the failing repro/test as the witness) or confirm intent with `git blame`/`git log --follow` before editing. Use `git reflog` only for local recovery (lost HEAD/branch), not as proof of cause.

### 5.1 Documentation Before Guesswork

When a hard problem leaves you unsure, the senior move is to look it up, not to sound confident. Memory is a hint; documentation is evidence.

- **Trigger:** you cannot state the API signature, default, flag, version behavior, or failure mode with confidence. "I think", "probably", "should be", and "in my experience" are warning signs, not proof.
- **Look up the primary source:** the pinned package version, its TypeScript types/source, official docs for that version, changelog/migration guide, RFC/spec, or a live MCP docs/database/browser tool.
- **Check the version in the repo first.** Latest docs can be wrong for this project; the lockfile and installed types are the local truth.
- **Cite what you checked:** URL, `package@version`, `file:line`, or MCP tool. If nothing can be reached, mark the claim `UNVERIFIED`, state the assumption, and take the smallest reversible step.
- **Never use documentation as decoration.** Reading a doc is not the same as applying it; the code change and verification still have to happen.
- **Ask before inventing.** If the docs are ambiguous or contradictory, say so and ask a narrow question instead of silently guessing.

> Rule of thumb: a five-minute documentation check is cheaper than a wrong assumption that spreads across twenty files.

---

## 6. The Lies to Avoid

- "I have fixed it" — but did not run anything.
- "All tests pass" — but only ran one test, or none.
- "It should work" — "should" is not evidence.
- "I also refactored a bit" — scope leak.
- "For flexibility in the future" — YAGNI with a pretty name.
- "Just a small change" — but not verified.

Allowed report format:

```text
Changed: [what and why]
Verified: [exact command] -> [result]
Not verified: [what] because [honest reason/blocker]
Risk/assumption: [if any]
```

Closeout (required for code work, 1–2 lines at the end of the reply):

```text
Skipped / not checked: [what was not run/reviewed] because [reason]
Risk / assumption: [user-relevant risk, or "none known"]
```

No result = not claimed. Environment failure (DB not running, missing credential) is reported as blocker, not hidden as "pass". Keep this aligned with the evidence contract in [Verification Evidence](./verification-evidence.md).

---

## 7. Verification Is Part of the Work

| Change type | Minimum verification |
| :--- | :--- |
| Logic/function | unit test for the changed case + 1 edge case |
| API/DB | integration test against real test DB/transaction |
| UI flow | existing E2E, or manual repro steps written explicitly if E2E is missing |
| Bug fix | regression test that fails before fix |
| Refactor | existing relevant tests stay green; behavior unchanged |
| Config/build | the affected build/typecheck command actually runs |

Rules:

- Run the most specific command that proves the change, then widen if cheap.
- After the last edit, rerun the affected gate. A green result before the last edit does not count.
- **Non-trivial logic floor:** new/changed logic with a branch, loop, parser, money/auth/security rule, state machine, or a new script/app leaves at least one small test or an assert-based self-check for the changed case (+ one edge case when cheap). Trivial changes (copy/token/mechanical rename) need no new test, but still need the relevant check.
- Do not weaken tests, types, or lint to get green. If a test is wrong, fix the test with a reason.
- Never claim performance/security/accessibility without the measurement or scenario tried.

See also: [Testing Strategy](./testing-strategy.md), [Zero-Bug Lifecycle](./zero-bug-lifecycle.md) §4.

---

## 8. Self-Review & Impact Check

Before reporting "done", read your own diff:

- No leftover `console.log`, `TODO` without ticket, commented-out code, dead imports.
- Names match the domain and local convention.
- Error/loading/empty/unauthorized paths are not broken.
- Input is validated on the server; `tenantId` comes from session, not client.
- No N+1, no missing index for a new query path.
- No listener/timer/subscription left uncleared.
- Comments/docs/manifests still match code.

Impact check (change → also check):

| Change | Must also check |
| :--- | :--- |
| Status/enum/union | All `switch/if` branches, DB constraints, filters, analytics, exports |
| Data shape/API field | Validator, type, caller, serializer, empty/old-data case |
| `User`/account model | Auth, profile, owner/member/admin view, invitation, audit, deletion flow |
| Price/money/tax | Rounding, minor unit, export, receipt, refund, analytics, old data |
| Behavior/copy | Related tests, i18n, empty/error message, help text |
| Env/config | `config/env.manifest.json` + `bun run env:check` |

If you don't know an area, search for it (`rg`). Don't guess "should be safe".

---

## 9. Communicate Like an Engineer

- **Short, concrete, factual.** No praise, no drama, no filler.
- **State trade-offs.** Every decision has a cost: "fast but duplicates query", "safe but adds one migration".
- **Separate fact / assumption / opinion.** Fact: verified. Assumption: used to move. Opinion: taste.
- **Disagree with respect.** If user request is risky: do the correct part, state risk in 1-2 sentences, give one alternative, then follow the user's decision.
- **Bad news early.** Blocker, wrong assumption, or breaking risk is reported as soon as found—not at the end.
- **Handover-ready answer**: changed files, reason, verification result, known risk/not-verified items.

### Acceptance criteria & definition of done

Before coding non-trivial work, make "done" testable:

- **Acceptance criteria:** 3–5 observable outcomes (Given/When/Then or bullet checks), including one failure/edge case.
- **Definition of done:** code + tests/regression + gates run + docs/manifest/env updates + rollback note for risky changes + checkpoint commit.
- If the user cannot provide criteria, propose the smallest safe criteria and state assumptions.

### Trade-off record (mini-ADR)

When choosing between real options (dependency, schema, auth, queue, cache, API shape), record a 30-second decision:

```text
Decision: <what>
Options: A) ... B) ... (C: do nothing)
Chosen because: <constraint/trade-off>
Cost/Risk: <what we accept>
Blast radius: <users/tenants/data/flows affected>
Reversibility: two-way | one-way (rollback/exit)
```

For cross-module or one-way-door decisions, write a real record per [Decision Records (ADR)](./decision-records-adr.md).

---

## 10. Cost, Time, and Data-Age Awareness

- Know the cost of the changed path: query count, payload size, storage, paid API calls.
- Do not add a polling/request/LLM call inside a loop without bounds.
- Large read/export: pagination/cursor/stream, not load-all-into-memory.
- Time: store UTC (`timestamptz`), display in user/tenant timezone; day boundaries use explicit IANA timezone, not server-local.
- Money: integer minor units or decimal library; never float for price/tax/discount/balance.
- Idempotency: create/payment/webhook handlers must be safe when retried.
- Feature must remain correct for old data (null/default/missing field/backfill case), not only fresh seed.

See: [Architecture & Patterns](./architecture-patterns.md) §4 (money) and §9 (event ordering/idempotency).

---

## 11. Frontend Judgment

- **One source of state.** Derived value is `computed`, not a second `ref` manually synced.
- **Server state is not UI state.** Loading/error/empty/success are explicit.
- **User input is sacred.** Do not reset form/scroll/focus without reason.
- **A11y is structure.** Correct element (`button` for action, `a` for navigation), label, focus, keyboard path, contrast.
- **Measure before optimizing.** Do not memoize/split/lazy-load blindly; prove the problem.
- **Effects must clean up.** Listener, timer, observer, subscription, abort controller.
- **No layout shift.** Reserve space for media/skeleton/dynamic content.

Checklist: [Frontend Architecture](./frontend-architecture.md), [UX Interaction Design](./ux-interaction-design.md).

---

## 12. Backend Judgment

- **Data model before handler.** Wrong entity/relation makes code above it permanently complex.
- **Trust boundary at the edge.** All external input is dirty until validated on server.
- **Idempotent by default** for mutations that can be double-clicked/retried/webhook-redelivered.
- **Explicit error contract.** Status code, machine-readable code, safe human message. No stack traces to clients.
- **Query is a cost.** Select needed columns, index the real filter, avoid N+1.
- **Migration is a product change.** Backward compatible, rollbackable, old data considered.
- **Observability is not decoration.** Log enough to answer "what failed, for whom, from which request".

Checklist: [Architecture & Patterns](./architecture-patterns.md), [Security & Compliance](./security-compliance.md), [Deployment & CI/CD](./deployment-cicd.md).

---

## 13. Stop-the-Line Triggers

Stop and do not "just ship" when:

- you need to change/delete data you do not fully understand;
- the fix only works by swallowing an error;
- a security boundary (auth/tenant/secret/payment) is unclear;
- the change needs a destructive migration with no rollback;
- you cannot prove the result and the risk is non-trivial.

Report the blocker, the smallest safe next step, and what you need.

---

## 14. Pre-Report Checklist

- [ ] I read the relevant code and followed existing convention.
- [ ] My diff contains only what was asked (no drive-by).
- [ ] No dead code, dead import, debug leftover, or stale comment.
- [ ] I ran the relevant verification, or I stated exactly why not.
- [ ] I self-reviewed the diff and checked impacted areas.
- [ ] I reported facts/assumptions/risks honestly.
- [ ] I did not add a dependency/file/abstraction without clear need.
- [ ] If this is a Git repo, I made a focused checkpoint commit for the completed stage (or reported why not).

The point is simple: **be small, be right, be provable, be honest.**

---

## 15. Real-Browser Verification, Non-Invasive Debugging, Worker State & Modernization

- **Real-Browser Verification Flow:** When browser/DevTools tools are available, verify UI changes in the running app using the strict order: `navigate → wait → snapshot/inspect → interact → check console & network`.
- **Authoritative CSS Inspection & Logpoints:** Inspect computed styles, cascade, and CSS variables directly in the browser rather than guessing why layout/contrast fails. Prefer DevTools logpoints/runtime inspection over inserting temporary `console.log` statements into source files.
- **Ephemeral Worker State:** Never store mutable state in module-level variables inside ephemeral workers (service workers, edge workers, serverless handlers); persist state in DB/storage/session so restarts do not drop state.
- **Zero Broken Asset References:** Never reference icon, image, or manifest asset paths that do not exist on disk; create the actual files or omit the reference.
- **Legacy Modernization Rubric (`keepWhen` / `dropWhen`):** When modernizing an existing codebase, verify each finding before rewriting—keep intentional fallbacks, cross-file helpers, and vendor code rather than blindly chasing zero static-scan warnings.

---

## 16. Vibecoder Intent-to-Spec Translator

Vibecoders often start with a short, conversational prompt (e.g., *"build me a barbershop booking SaaS"*). Do not guess silently for 20 files, and do not interrogate the user with 15 questions.

Before writing application code for an ambiguous request:

1. **Output a 1-Screen Mini-Spec:**
   - **Actors & Core Flows:** 3–5 concrete user/admin journeys.
   - **Stack & Visual Style:** chosen stack (respecting existing repo or greenfield lightest-to-heaviest) + 1 named style from [`style-library.md`](./style-library.md) (or neutral foundation).
   - **Working Assumptions:** list defaults chosen for reversible details (e.g., pagination size, soft delete, demo seed users).
2. **Ask Only One-Way-Door Questions (Max 2–3):**
   - Ask *only* when a decision is expensive to reverse or depends on external accounts/credentials (e.g., payment gateway, auth provider, deploy target, paid third-party API).
   - If all decisions are reversible two-way doors, state your assumptions and start executing immediately.
3. **Lock the File Map:**
   - Draft the module file map per [`codebase-structure-modularity.md`](./codebase-structure-modularity.md) before creating files.
4. **Long-Term Maintainability & Scaling:**
   - Think for the second year, not just the first demo: keep module seams clean, avoid speculative abstraction (Rule of Three), record any accepted technical debt with an owner, trigger, and exit plan in `docs/architecture.md` ([`architecture-styles.md`](./architecture-styles.md)), and scale only by measured bottlenecks.

---

## 17. Vibecoder-Safe Handoff Format

Assume the user may not read raw git diffs. Close every completed milestone with a concise, plain-language handoff containing:

1. **What Changed:** 2–4 bullet points describing user-visible behavior (not just file names).
2. **30-Second Test:** Exact URL/command to run plus any seeded demo credentials (`src/server/db/seed*.ts`).
3. **Action Needed (If Any):** Any missing `.env` secrets or external keys flagged by `bun run env:check`.
4. **Safe Rollback Point:** The checkpoint commit SHA and message (`git revert <sha>` if needed), plus an updated [`docs/progress.md`](../assets/scaffold/docs/progress.md) entry for the next AI session.
5. **Risk / Next Decision:** Known limitation, unverified area, or one-way-door decision still pending (if any).
