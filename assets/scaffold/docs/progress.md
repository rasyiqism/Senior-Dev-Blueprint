# Progress Log

Record progress per checkpoint. One entry = one completed stage/issue + verification + commit.

## Entry format

### YYYY-MM-DD HH:MM — <checkpoint title>
- **Scope:** what was done (and what was intentionally not done)
- **Changes:** main files/behavior
- **Verification:** commands run + brief result (or an honest blocker)
- **Risks/next:** remaining risks, follow-ups, or decisions
- **Commit:** `<sha> <conventional-commit-message>`

## Entries

### <fill date> — Scaffold initialized
- **Scope:** initial scaffold
- **Changes:** project structure, guardrails, env manifest, UI manifest, deploy templates
- **Verification:** `bun run typecheck` / `bun run build` / `bun test` (record results)
- **Risks/next:** fill real env values via GitHub Actions Secrets/Variables; set deploy target
- **Commit:** <sha>
