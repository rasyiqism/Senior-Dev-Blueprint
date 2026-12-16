# Verification Evidence, Baseline Gates & Machine-Readable Handoff

> **Law:** a claim without a command, an exit code, and an artifact is not evidence. "Tested", "works", and "PASS" are conclusions, not proof.

This guide closes the gap between what the agent says and what actually ran. It applies to every change class; the depth scales with blast radius.

---

## 1. Evidence Status Vocabulary

Use only these statuses:

| Status | Meaning |
| :--- | :--- |
| **PASS** | Command ran after the last edit; exit code `0`; artifact recorded. |
| **FAIL** | Command ran; non-zero exit; failure is reported with the relevant output. |
| **NOT RUN** | Check was not executed; give the reason and the residual risk. |
| **N/A** | Check does not apply; give the reason (e.g. docs-only change, no UI). |

Never convert `NOT RUN` into `PASS` because the code "looks right". Code inspection is a valid fallback, but label it as inspection, not execution.

---

## 2. Baseline First (Existing Repos)

Before changing an existing project, capture the state you are starting from:

```bash
git rev-parse --short HEAD
git status --short
bun run typecheck
bun test
bun run build
```

For UI or performance work, also capture:

- Lighthouse / Core Web Vitals for the affected page.
- Bundle size for the affected entry.
- Accessibility scan (axe, pa11y, or manual keyboard pass).
- Any known failing tests or warnings that predate your change.

Write the baseline to `docs/verification-baseline.md` or the Baseline section of [`assets/verification-report.md`](../assets/verification-report.md). If a tool is unavailable, record `NOT RUN` and why. Do not compare an existing app to greenfield numbers and call it a regression without a baseline.

---

## 3. Absolute Targets vs Delta Budgets

| Signal | Greenfield target | Existing repo rule |
| :--- | :--- | :--- |
| LCP | < 1.2s | No regression beyond 10% against baseline; improve or hold. |
| INP | < 100ms | No regression beyond 10%; no new long task over 50ms. |
| CLS | 0.00 | No new layout shift. |
| Lighthouse | 98–100 | No drop of more than 2 points on the affected page. |
| Initial JS | ≤ 100 KB gzip | No increase above 10% without a written reason. |
| Bundle | Budget from stack | No unexplained increase; remove dead weight when touched. |
| Tests | Business ≥ 85%, security 100% | No decrease; new behavior gets a regression test. |
| Static checks | Typecheck/lint/build clean | No new errors; pre-existing failures are listed as baseline. |

Absolute targets remain the goal. When they cannot be met, record a waiver with owner, risk, mitigation, and expiry using [Rule Precedence & Explicit Waivers](./rule-precedence-waivers.md).

---

## 4. Evidence Block

Record every check in a stable shape:

```yaml
evidence:
  - command: bun test
    status: PASS
    exit: 0
    timestamp: 2026-12-13T08:10:00Z
    commit: 1a2b3c4
    artifact: docs/evidence/test-2026-12-13.txt
    notes: 42 passed, 0 failed
  - command: bun run build
    status: FAIL
    exit: 1
    timestamp: 2026-12-13T08:12:00Z
    commit: 1a2b3c4
    artifact: docs/evidence/build-2026-12-13.txt
    notes: missing VITE_API_URL
```

### User-facing closeout (required for code work)

End the reply with 1–2 lines so risk is visible without reading the whole report:

```text
Skipped / not checked: <what> because <reason>
Risk / assumption: <user-relevant risk, or "none known">
```

`NOT RUN` items in evidence must appear here in plain language. This closeout does not replace evidence; it summarizes it.

Capture evidence with the actual command (not a summary). Useful witnesses (pick what fits):

- Runtime/API: `curl -sS -i <url>` (save body/headers as artifact); record status code.
- JSON/config: `jq . <file.json>` (or `python -m json.tool < file.json`).
- Ports/process: `ss -ltnp` / `lsof -i :PORT` (read-only).
- Output diff: `diff -u <expected> <actual>` (or `git diff --no-index -- a b`).
- Hanging command: `timeout 30s <cmd>` and record the timeout as `FAIL`/`NOT RUN` evidence, not silence.
- Shell scripts: `bash -n script.sh` (+ `shellcheck script.sh` when available).

Always keep the exit code and an artifact path; never report a number/score you did not measure.

Minimum evidence by change class:

| Change | Evidence |
| :--- | :--- |
| Micro / reversible | Relevant command + result. If no command applies, `N/A` with reason. |
| Normal feature | Static gates + regression test + UI browser check when UI changed. |
| High-risk | Static gates + security/tenant test + baseline + browser/a11y/perf evidence + rollback path. |

---

## 5. Browser, Accessibility, and Performance Evidence

**Browser (UI changes):**

- Viewports: `390×844` and `1440×900`.
- Record: URL, console errors, failed requests (`4xx/5xx`), horizontal overflow, and the click-through path.
- If browser tooling is unavailable: `NOT RUN` plus a code-inspection note. Never claim a screenshot or console check that did not happen.

**Accessibility:**

- Keyboard path reaches every control; focus is visible and restored after dialogs.
- Contrast meets WCAG AA; labels do not rely on color alone.
- Prefer an automated scan (axe/pa11y) plus the manual keyboard pass. Record both, or mark the missing one.

**Performance:**

- Use Lighthouse/CWV or the project's bundle analyzer.
- Compare against the baseline; report the metric, before, after, and delta.
- Do not quote a score without the URL, device profile, and date.

---

## 6. Machine-Readable Handoff

End every milestone with a human summary plus this block. The block is the contract for the next agent or CI check.

```yaml
blueprint-handoff:
  status: done | partial | blocked
  scope: "tenant onboarding + invite flow"
  change_class: micro | normal | high-risk
  changed:
    - path: src/server/modules/invite/service.ts
      why: add expiring invite tokens and audit log
  verification:
    - command: bun test src/server/modules/invite
      status: PASS
      exit: 0
      evidence: docs/evidence/invite-tests.txt
    - command: browser 390x844 / 1440x900
      status: PASS
      evidence: docs/evidence/invite-browser.md
  not_run:
    - check: full E2E suite
      reason: out of scope; affected flow covered by integration tests
  waivers: []
  env_missing: []
  commit: 1a2b3c4
  risks:
    - invite email rate limit needs production verification
  approvals:
    - action: production migration
      approved_by: pending
  next: run staging smoke test before deploy
```

Rules:

- `changed` lists real files with a one-line why, not a dump of `git diff`.
- `verification` contains only commands run after the last edit.
- `not_run` is mandatory when a relevant gate was skipped.
- `commit` is the checkpoint SHA, or `none` when the repo is not Git.
- `approvals` records the one-way-door decision, not a vague "user said ok".

---

## 7. Review Checklist

- [ ] Baseline captured before editing an existing project.
- [ ] Every `PASS` has a command, exit code, and artifact.
- [ ] `NOT RUN` and `N/A` have reasons and residual risk.
- [ ] UI evidence covers both viewports and console/network/overflow.
- [ ] Accessibility and performance evidence exists, or is marked missing.
- [ ] Waivers are linked with owner and expiry.
- [ ] Handoff block matches the actual commands and commit.
