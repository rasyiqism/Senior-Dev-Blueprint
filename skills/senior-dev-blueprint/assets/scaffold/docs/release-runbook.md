# Release & Deploy Runbook (Prebuilt Image)

This project follows the Senior Dev Blueprint release flow: **build once in CI, deploy by pulling a prebuilt image**.

## 1) Required GitHub configuration

Create GitHub Environments: `staging` (optional) and `production`.

For each environment, add Secrets/Variables with names matching `config/env.manifest.json`:

- **Secrets** (sensitive, `secret: true`): e.g. `DATABASE_URL`, `SESSION_SECRET`, payment/webhook secrets.
- **Variables** (non-secret): e.g. `VITE_API_BASE_URL`, `VITE_APP_NAME`.

Rules:
- Never commit secret values. Never paste secrets into release notes/issues/logs.
- When an env key changes: update `config/env.manifest.json` + `.env.example` + GitHub Secrets/Variables in the same PR/release.

## 2) CI build (GitHub Actions / your CI)

- CI runs: install (`--frozen-lockfile`) + typecheck + tests + env/structure/db checks + build.
- Release image workflow builds an OCI image and pushes to GHCR.
- The pushed image is the deploy artifact (tag + digest). Do not rebuild per environment.

## 3) Release

```bash
# from a green main commit
git tag vX.Y.Z
git push origin vX.Y.Z
# then create GitHub Release and use "Generate release notes"
```

Release notes must include: summary, Added/Changed/Fixed/Security, breaking changes + migration/rollback, env/DB steps, verification/smoke test, known issues. Auto-generate from commits, then verify/complete.

## 4) Deploy to VPS/server (pull prebuilt image)

On the VPS (example with Docker Compose):

```bash
# login to registry (use a deploy token, not a personal password)
docker login ghcr.io -u <user> -p <token>

# pull the exact digest produced by CI (immutable)
docker pull ghcr.io/OWNER/APP@sha256:<digest>

# update compose/image reference to the digest, then:
docker compose up -d

# smoke test
curl -fsS https://your-domain/healthz
```

Rules:
- **Do not** `git pull` + build on the VPS.
- **Do not** edit code directly on the server.
- Server only: pull image + run + inject env/volumes.
- Rollback = redeploy previous image digest/tag.

## 5) DB migrations (when present)

- Run forward-only migrations during deploy window (`expand -> migrate -> contract`).
- Take backup/snapshot before destructive migration; verify restore.
- If risky, rollback code (previous image) first; fix data with a follow-up job.

## 6) Post-deploy smoke test

- `/healthz` returns 200
- critical page loads
- login works (if applicable)
- one sandbox transaction/webhook (if applicable)
- watch error rate/latency for 5-10 minutes; rollback to previous digest if broken

## 7) Rollback

```bash
# redeploy previous known-good digest
docker pull ghcr.io/OWNER/APP@sha256:<previous-digest>
# point compose to previous digest and restart
docker compose up -d
```

Record: who decided, why, the digest rolled back to, and verification result.
