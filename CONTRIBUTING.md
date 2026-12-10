# Contributing

Thanks for contributing to `senior-dev-blueprint`.

## Ground rules (this repo follows its own skill)

- **Read before write.** Understand the affected file, its references, and the validator before changing behavior.
- **Small, isolated checkpoints.** One coherent change per commit. Do not mix unrelated refactors/docs/fixes.
- **No drive-by changes.** No mass rename/format/dependency bump outside scope.
- **Delete dead files.** Remove unused scratch/backup/temp assets in the same checkpoint; Git history is the archive.
- **No secrets.** Never commit `.env` values, tokens, or credentials. Use GitHub Actions Secrets/Variables for CI/CD values.

## Conventional Commits (required)

Use Conventional Commits so release notes/changelog can be auto-generated:

```text
feat(scope): add prebuilt image release workflow
fix(scaffold): handle missing env manifest safely
docs(readme): document VPS prebuilt deploy flow
chore(ci): pin action versions
refactor(validator): extract link check
test(evals): cover release-note trigger case
```

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `build`.

## Local checks (before commit)

```bash
bun scripts/validate-skill.ts
bash -n scripts/*.sh
```

For scaffold changes, also smoke-test the scaffold:

```bash
./scripts/init-project.sh /tmp/sbp-scaffold
cd /tmp/sbp-scaffold && bun install && bun run typecheck && bun run build && bun run test
```

## Adding/changing rules

- Update `SKILL.md` (source of behavior) and the relevant `references/*.md`.
- Keep `SKILL.md`, `evals/evals.json`, and `package.json` versions in sync.
- Add/update evals for new rules (positive + negative where relevant).
- Update `README.md` and `CHANGELOG.md` (`[Unreleased]`) in the same change.

## Releases

Releases are cut from green `main` commits only.

1. Bump version in `SKILL.md`, `evals/evals.json`, and `package.json`.
2. Move `[Unreleased]` notes into a new version section in `CHANGELOG.md`.
3. Commit with `chore(release): vX.Y.Z`.
4. Create/push tag `vX.Y.Z`.
5. Create GitHub Release and use **Generate release notes** (from commits), then verify/complete it (summary, breaking changes/migration, env/DB steps, verification, known issues).
6. Confirm required env values exist as GitHub Actions Secrets/Variables for the target environment (names match `config/env.manifest.json`). Never put secret values in release notes.

The `release.yml` workflow generates GitHub release notes on tag push; verify and complete them before announcing.
