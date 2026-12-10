# Security Policy

## Supported versions

The latest release on `main`/latest tag is supported.

## Reporting a vulnerability

Please **do not** open a public issue for security vulnerabilities.

- Use GitHub Security Advisories (private report) for this repository if enabled.
- If private advisory is unavailable, contact the maintainer via the GitHub profile contact and include: impact, affected files/versions, reproduction steps, and a minimal proof.

## Secrets & credentials

- Never commit secrets (`.env`, tokens, API keys, private keys).
- Store required CI/CD/production values in **GitHub Actions Secrets/Variables** per environment, aligned with `config/env.manifest.json`.
- Rotate/revoke credentials immediately if exposure is suspected.
