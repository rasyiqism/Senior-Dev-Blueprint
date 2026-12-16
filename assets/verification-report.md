# Verification Report: <feature / checkpoint>

> Copy to `docs/verification-report-NNN.md`. Fill only what actually ran. `NOT RUN` is a valid result; a fabricated `PASS` is not.

## 1. Scope

- **Change class:** micro / normal / high-risk
- **Commit:** `<sha>` (or `none`)
- **Affected surfaces:** `<files / routes / pages>`
- **Acceptance criteria:** `<what must be true>`

## 2. Baseline (existing repos only)

| Check | Command / Tool | Baseline | Notes |
| :--- | :--- | :--- | :--- |
| Typecheck | `bun run typecheck` | PASS / FAIL |  |
| Tests | `bun test` | PASS / FAIL | known failures: |
| Build | `bun run build` | PASS / FAIL |  |
| Lighthouse / CWV | `lighthouse <url>` | LCP / INP / CLS |  |
| Bundle | `bundle analyzer` | KB gzip |  |
| Accessibility | `axe` / manual keyboard | issues: |  |

## 3. Evidence

| # | Command / Check | Status | Exit | Artifact | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `bun run typecheck` | PASS / FAIL / NOT RUN / N/A |  |  |  |
| 2 | `bun test` |  |  |  |  |
| 3 | `bun run build` |  |  |  |  |
| 4 | Browser `390×844` |  |  |  | console / network / overflow |
| 5 | Browser `1440×900` |  |  |  | console / network / overflow |
| 6 | Accessibility scan |  |  |  |  |
| 7 | Performance delta |  |  |  | before → after |

## 4. Waivers

- `WV-___`: `<rule>` — reason, risk, mitigation, owner, expiry.

## 5. Handoff

```yaml
blueprint-handoff:
  status: done | partial | blocked
  scope: ""
  change_class: micro | normal | high-risk
  changed:
    - path: ""
      why: ""
  verification:
    - command: ""
      status: PASS | FAIL | NOT RUN | N/A
      exit: 0
      evidence: ""
  not_run:
    - check: ""
      reason: ""
  skipped_not_checked: []
  risk_assumption: ""
  waivers: []
  env_missing: []
  commit: ""
  risks: []
  approvals: []
  next: ""
```

Closeout line (reply): `Skipped / not checked: ...` + `Risk / assumption: ...`
