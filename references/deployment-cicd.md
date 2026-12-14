# Rasyiqi Deployment & CI/CD Specification

Deploy must be **boring and repeatable**. Every release comes from a commit that passed the quality gates, is built once, and is promoted—never rebuilt per environment. This document complements [Tech Stack & Tooling](./stack-tooling.md) and [Performance, SEO & Lighthouse](./performance-lighthouse-seo.md).

---

## 1. Environment & Configuration

| Environment | Purpose | Data | URL |
| :--- | :--- | :--- | :--- |
| Local | Development | Seed/fictional | `localhost` |
| Preview | Per-PR review | Separate DB branch / schema | `pr-123.preview.domain` |
| Production | Real users | Real, backed up | `domain` |

Rules:
- **12-factor**: configuration through the environment, not hardcoded. One image/artifact for all environments.
- `.env` never enters the repo; `.env.example` documents variables without secret values.
- Validate env at boot: if a required variable is missing, **fail fast** with a clear message. In-code defaults only for safe non-secret values (port, local URL)—see [Env Single-Source](./env-config-sync.md); never silently default secrets or credentials.
- Secrets live in the platform secret manager (not in build logs, not in `NEXT_PUBLIC_*`/`VITE_*` bundled to the client).

---

## 2. Reproducible Build

```bash
bun install --frozen-lockfile
bun run locales:build
bun run typecheck
bun run lint
bun test
bun run build
```

Rules:
- `--frozen-lockfile` is required in CI; the lockfile is committed.
- **The CI/build provider follows what the user owns**: default to **GitHub Actions** when the repo is on GitHub; if the user uses GitLab CI / Buildkite / another CI service, use that (do not force a provider they do not own). Ensure the pipeline runs the same gates.
- Build **once** in CI, produce a **built container/OCI image** (or an equivalent immutable artifact), then push to the registry with a version tag + digest. Promote the same artifact/image to staging → production.
- Do not add a different build step in production.
- Record the commit version (`GIT_SHA`), build time, and dependency versions in the artifact/image labels.
- **Commit per checkpoint (Git workflow)**: finish one stage/problem → run the relevant gate → review `git diff --stat` → make a small, isolated commit. Do not pile several unrelated stages/bugfixes into one commit; each commit must be understandable and revertible on its own. If a gate fails due to environment/blocker, record the blocker and do not claim the checkpoint is done.

---

## 3. CI Pipeline (GitHub Actions example)

```yaml
name: ci
on:
  pull_request:
  push: { branches: [main] }

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:17
        env: { POSTGRES_PASSWORD: test, POSTGRES_DB: app_test }
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready --health-interval 5s --health-timeout 5s --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:test@localhost:5432/app_test
      TZ: Asia/Jakarta
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v2
        with: { bun-version: latest }
      - run: bun install --frozen-lockfile
      - run: bun run locales:build
      - run: bun run typecheck
      - run: bun run lint
      - run: bun run env:check
      - run: bun run db:migrate
      - run: bun test --coverage
      - run: bun run build
      - run: bun run test:e2e
```

Pipeline rules:
- Fail at the cheapest step first (typecheck → lint → unit → build → e2e).
- Cache dependencies and build output; do not blindly cache OS-bound `node_modules`.
- The PR pipeline must be green before merge; branch protection is on.
- A preview deploy is created per PR and removed automatically when the PR closes.

---

## 4. Database Migrations

Migrations are the riskiest part of a deploy. Treat them as a separate operation.

### Expand → Migrate → Contract pattern (zero-downtime)

1. **Expand**: add the new column/table compatible with old code (nullable/default), deploy code that writes to both.
2. **Migrate**: backfill data in a background job, verify counts.
3. **Contract**: once the old code is gone, remove the old column/table in the next release.

Rules:
- **Forward-only**; never edit a migration that has already run in production.
- Migrations must be **idempotent** when re-run by a crashed job.
- Destructive `DROP`/`ALTER TYPE` must not ship in the same release as code still using it.
- Run migrations under an **advisory lock** so two instances do not race.
- Back up/snapshot before destructive migrations; test the restore, not just create the backup.
- Large migrations (backfilling millions of rows) are split into batches + pauses; do not lock the old table for long.

---

## 5. Release & Zero Downtime

- Health checks: `GET /healthz` (liveness, no DB) and `GET /readyz` (readiness, checks DB/cache).
- **Graceful shutdown**: catch `SIGTERM`, stop accepting new connections, finish in-flight requests (drain), close the pool, then exit. Explicit drain timeout (e.g. 25s).
- Rolling or blue/green deploys; never take all instances down at once.
- Ensure code is **compatible with two schema versions** during the release window.
- Workers/queues must also drain and stop taking new jobs on shutdown.
- **Deploying to a server/VPS: prefer a prebuilt image.** The server/VPS only `pull`s the image by digest/tag from the registry and runs it (Compose/systemd/k8s as per setup). **Do not** build on the production server, do not `git pull` + build on the VPS, and do not edit code directly on the server—that makes releases non-reproducible and prone to drift. The build happens in CI; the server is runtime + config/env + data volume only.

### Feature flags for risky changes

- Use a flag for new features that change money flow, permissions, notifications, or schema; not to hide half-finished code.
- Flags are evaluated **on the server**, have a safe default (`off`), and can be turned off without redeploy (kill switch).
- One flag = one owner + expiry date. Once 100% released and stable, remove the flag and the old path—do not let it become permanent config.
- Test both paths (on/off) in CI or staging; ensure the off path does not corrupt data already written by the on path.
- Schema changes still go through expand→migrate→contract; a flag does not replace a safe migration.

### Progressive delivery (reduce blast radius)

For high-risk changes, do not go 0→100% in one jump. Roll out in stages and let metrics decide.

- **Dark launch**: run the new path in shadow (no user effect) and compare results/logs before exposing it.
- **Canary / ring rollout**: 1% → 5% → 25% → 100% (or internal → beta → all). Hold each step long enough to observe.
- **Blue/green**: keep the previous version ready for instant traffic switch-back.
- **Gate on metrics, not time alone**: advance only while SLOs/SLIs hold (error rate, p95/p99, queue age, business success rate) and no data-correctness drift. Define the rollback trigger before rollout (e.g. 5xx > 2% for 5 min or SLO burn).
- **Auto-rollback / kill switch**: on trigger, roll back code or flip the flag off immediately; do not wait for a meeting.
- **Verify after each step**: smoke tests + key metrics + reconciliation; a "healthy" deploy with wrong data is not healthy. Keep the old path until the new path is proven over a full business cycle.

---

## 6. Rollback

- Code rollback = deploy the previous artifact/image (immutable tag/digest). Must be tested, not assumed.
- **VPS rollback = switch to the previous image digest/tag** (pull + restart), not a rebuild of old code.
- Database rollback is **not automatic**: destructive migrations cannot be safely undone. Prepare a reverse (down) migration or a restore from snapshot with a clear procedure.
- Prepare a runbook: who decides to roll back, the commands, and how to verify afterward (template: [`assets/runbook-template.md`](../assets/runbook-template.md)).
- **Rollback decision (fast):** roll back code now if error rate/latency/data corruption risk crosses threshold or user impact is growing; forward-fix only when the fix is small, verified, and rollback is riskier. After rollback, verify `/readyz`, smoke flow, and key metrics before closing.
- When in doubt, roll back code first; fix data with a separate job.

---

## 7. Secrets & Access

- Least privilege: CI has only the access it needs; production credentials are unavailable in PRs from forks.
- Rotate secrets periodically and on any sign of a leak.
- Never print secrets to logs; mask them in CI.
- Access production via SSO + audit; no shared SSH passwords.
- Separate DB read/write credentials; the application does not use a superuser.
- **Env values needed by CI/CD/production must be stored in GitHub (Secrets/Variables feature)**: secrets (`secret: true` in the manifest) go into **GitHub Actions Secrets** (prefer *Environment secrets* per environment: `production`/`staging`/`preview`); non-secret values genuinely needed by the workflow may use **GitHub Actions Variables**. Never commit secret values to the repo, issues, or logs. Key names must match the `config/env.manifest.json` contract; when an env key changes, update the manifest + `.env.example` + GitHub Secrets/Variables in the same change/release.

---

## 8. Post-Deploy Verification

After deploy, run automated smoke tests:

1. `/healthz` and `/readyz` → 200.
2. Critical pages (home, login, checkout) → 200 and key elements present.
3. Test login → session created.
4. One sandbox transaction / test webhook → correct state.
5. Check error rate & latency for the first 5–10 minutes; be ready to roll back if it crosses a threshold.

---

## 9. Living Documentation (Single-PR Sync)

Documentation updated "later" is almost never updated. Every contract change must include its documentation in the same PR.

| Change | Must ship in the same PR |
| :--- | :--- |
| Endpoint/route, request/response, status code | OpenAPI/Swagger (or shared type contract) + request/error examples |
| Database schema, index, migration | Migration notes, backfill plan, and rollback runbook |
| New/renamed/removed env variable | `config/env.manifest.json` → `.env.example` → operator documentation ([Env Sync](./env-config-sync.md)) |
| Behavior/business rule change | `docs/progress.md`/decision ADR + change notes |
| Risky feature | Feature flag, default, owner, and removal date |

Rules:

- **One PR, one truth**: code + contract + docs + tests in one change; closing a PR with documentation TODOs is forbidden.
- **Generate where possible**: OpenAPI from schema, `.env.example` from the manifest. Manual docs are only for decisions and rationale, not a list of generatable fields.
- **Changelog for users/operators**: concise format (Added/Changed/Fixed/Deprecated/Removed/Security) and state breaking changes + migration steps.
- **Docs are reviewed too**: documentation that contradicts code is a bug; mark the PR as not done when the contract changes without docs.
- **CI guards against drift**: `env:check` is required; if there is a schema/route diff, run the OpenAPI check or at minimum require docs files to change.
- **Delete stale docs**: removed routes/flags/fields must disappear from the documentation in the same PR.

---

## 10. GitHub Release (Complete Release Notes)

When releasing to GitHub (tag/release), release notes must be complete and auditable.

- **Tag from a commit that passed the gates**: release only from `main`/a CI-green commit; the version tag follows semver (`vX.Y.Z`) and points to the same artifact/commit.
- **Changelog auto-generated from commits, then completed**: generate release notes automatically from the commit history (e.g. GitHub *Generate release notes* / `gh release create vX.Y.Z --generate-notes`), then ensure the result is complete. This is why commits must follow Conventional Commits and be per checkpoint (see [Engineering Judgment](./engineering-judgment.md) §3).
- **Minimum release note content**: summary, changes (Added/Changed/Fixed/Deprecated/Removed/Security), breaking changes + migration/rollback steps, DB/env migrations that must be applied, verification/smoke test steps, and known issues if any.
- **Env/secrets at release**: ensure every required key in `config/env.manifest.json` already exists as GitHub Actions Secrets/Variables for the target environment before deploy; never put secret values in release notes/changelog.
- **Clean up junk before release**: no experimental/backup/temp/dead-asset code files ship; delete dead code (the history stays in Git).
- **Artifacts & evidence**: include version/`GIT_SHA`, links to key PRs/commits, and the relevant gate results (typecheck/test/build/migration).

## 11. API & Schema Contract Compatibility (expand-contract)

Public/consumer-facing contracts (HTTP API, events, DB schema) must change without breaking running clients or old code during rollout.

- **Backward-compatible by default**: add fields/endpoints; do not rename/remove/change meaning in one step. Make new request fields optional with safe defaults; never repurpose an existing field.
- **Version / deprecate explicitly**: for breaking API changes, version the route or negotiate via media type. Mark deprecated fields/routes in OpenAPI + `Deprecation`/`Sunset` headers, log/measure usage, then remove only after usage is zero and a deprecation window passes.
- **DB expand→migrate→contract** (maps to §4): expand (add nullable/new column/table), dual-write/backfill + read-new, then contract (drop old) in a later release once no code reads it. Never drop/rename in the same release as dependent code.
- **Event/schema evolution**: additive changes only; consumers must ignore unknown fields; keep producer/consumer compatible across one deploy window.
- **Contract tests**: verify provider responses/events against the documented schema (OpenAPI/JSON Schema) and keep consumer-facing examples; run in CI so a breaking change fails before merge.

## 12. Checklist

- [ ] Reproducible build with `--frozen-lockfile`, immutable digest-pinned artifact.
- [ ] CI/build uses the provider the user owns (default GitHub Actions); same gates.
- [ ] Container/OCI image built once in CI and pushed to the registry (tag + digest); not built per environment.
- [ ] Env validated at boot; fail fast if required values are missing.
- [ ] CI: typecheck, lint, unit, migration, build, e2e — all green before merge.
- [ ] `bun run env:check` passes and all manifest keys are present in the target environment.
- [ ] Per-PR preview + separate DB, removed automatically.
- [ ] Forward-only migrations, expand→migrate→contract, advisory lock, tested backup.
- [ ] Risky features behind a server-side feature flag with a safe default, owner, and removal date.
- [ ] High-risk rollout is staged (canary/ring/blue-green) with metric gates and a defined auto-rollback trigger.
- [ ] Health/readiness endpoints exist; graceful shutdown + drain.
- [ ] Server/VPS deploy uses a prebuilt image (pull+run), not build/git-pull on the server.
- [ ] Code rollback tested via the previous image digest/tag; DB/restore rollback plan is clear.
- [ ] Secrets in the secret manager/GitHub Actions Secrets, least privilege, not in the client bundle/logs.
- [ ] Post-deploy smoke tests + monitoring active.
- [ ] Incident & rollback runbook available and known to the team (owner, rollback trigger, verify steps).
- [ ] Changed endpoints/schema/env have OpenAPI, examples, manifest, and changelog updates in the same PR.
- [ ] API/schema changes are backward-compatible (expand-contract); deprecations versioned/measured; contract tests pass.
- [ ] No documentation references removed routes/flags/fields.
- [ ] Junk/experimental/dead backup code files are removed before release.
- [ ] GitHub release has complete notes + auto-generated changelog from commits (and has been verified/completed).
