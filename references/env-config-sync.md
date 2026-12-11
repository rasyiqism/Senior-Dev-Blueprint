# Env Single-Source & Sync Law

Classic problem: `.env.example` gets updated, but `.env` and `.env.production` are forgotten. Old unused keys pile up for years. Nobody knows which file is correct until deploy fails because one variable is empty.

The law is one: **`.env` is not the source of truth. `config/env.manifest.json` is the contract.** All env files are derived artifacts that must stay in sync with it.

This complements [Architecture & Patterns](./architecture-patterns.md) and [Deployment & CI/CD](./deployment-cicd.md). Applies to all projects and all styles.

---

## 1. Four Failures Prevented

| Failure | Symptom | Prevented by |
| :--- | :--- | :--- |
| **Example-only update** | AI adds key to `.env.example`, but `.env`/`.env.sandbox`/`.env.production` do not get it. | `env:check` compares key sets across all files |
| **Dead key** | Variable no longer used by code, but still exists in 4 files and docs. | `unused` detection + `env:prune` |
| **Silent drift** | One environment has a key others don't; nobody notices. | per-file report, exit 1 |
| **Secret leak** | Secret value pasted into `.env.example`, or server key gets a client prefix. | no secret values in template + scope validation |
| **Reference without definition** | Code uses `process.env.NEW_KEY` that is not in manifest. | two-way code scan |

---

## 2. Single Source: Manifest

Location: **`config/env.manifest.json`**. Created by `init-project.sh`, committed, readable by humans and agents.

```json
{
  "version": 1,
  "environments": ["local", "sandbox", "production"],
  "files": {
    "local": ".env",
    "sandbox": ".env.sandbox",
    "production": ".env.production",
    "example": ".env.example"
  },
  "vars": [
    {
      "key": "DATABASE_URL",
      "scope": "server",
      "secret": true,
      "required": ["local", "sandbox", "production"],
      "devValue": "postgres://postgres:postgres@localhost:5432/app",
      "description": "Postgres connection string."
    },
    {
      "key": "VITE_API_BASE_URL",
      "scope": "client",
      "default": "http://localhost:3000",
      "description": "API base URL for client bundle."
    }
  ]
}
```

Why manifest, not `.env.example`:

- `.env.example` is only a list; it doesn't know which key is **required**, which is **secret**, which is **client**, and for which **environment**.
- The manifest forces defining rules before writing values.
- `.env.example` can be **generated** from the manifest, so it cannot be forgotten.

### Required Fields

| Field | Meaning |
| :--- | :--- |
| `key` | Variable name `UPPER_SNAKE_CASE`, unique. |
| `scope` | `server` (secret/internal) or `client` (bundled). |
| `secret` | `true` = value must not appear in `.env.example` and must not use a client prefix. |
| `required` | Environments where the value must be **non-empty**. |
| `default` | Safe local value when key is not set. |
| `example` | Non-secret example value for `.env.example`. |
| `devValue` | Local value for secrets that have a safe local default (e.g. local DATABASE_URL). |
| `allowUnused` | `true` for infrastructure keys used outside app code. |
| `description` | One line; appears as a comment in template. |

---

## 3. Key Set Must Be Identical in All Files

Core rule: **every env file has the exact same key set as the manifest** — no missing, no extra.

- Missing key → **error** (drift).
- Extra key (not in manifest) → **error** (dead key).
- Duplicate key in one file → **error**.
- File not yet created → **warning** (can be created with `--init`/`--fix`).

Values may differ per environment. What must not differ is the **key list**.

---

## 4. Scope & Secret

| Rule | Wrong | Right |
| :--- | :--- | :--- |
| Client variable must use `VITE_`/`PUBLIC_` prefix | `API_URL` | `VITE_API_BASE_URL` |
| Server variable must not use client prefix | `VITE_DATABASE_URL` | `DATABASE_URL` |
| Client variable must not be secret | `VITE_PAYMENT_KEY` | `PAYMENT_API_KEY` (server) |
| Secret must not have a value in template | `SESSION_SECRET=abc123` | `SESSION_SECRET=` |
| Placeholder must be explicit | `changeme` | `<fill-me>` then fill it |

A client prefix means the value is **sent to the browser**. No secrets there. Ever seen `VITE_STRIPE_SECRET`? That's a leak, not configuration.

---

## 5. Flow for Adding a Variable (Must Follow Order)

1. **Manifest first**: add entry in `config/env.manifest.json` (key, scope, secret, required, default).
2. **Sync all files**: `bun run env:fix`.
3. **Fill values** in `.env`, `.env.sandbox`, `.env.production` per environment.
4. **Use in code** via one validated config module, not scattered `process.env`.
5. **Verify**: `bun run env:check`.

`env:fix` adds missing keys to **all** files at once. This prevents "only updated example".

---

## 6. Rename & Delete Flow

1. Change/remove key in manifest.
2. Replace all code usages (TypeScript will catch if using a typed config module).
3. `bun run env:prune` — removes keys not in manifest from all files.
4. `bun run env:check --strict` — ensure no leftover references.

Do not keep dead keys "just in case". If unused, delete. History is in git.

---

## 7. Commands

| Command | Function | Mutates files? |
| :--- | :--- | :--- |
| `bun run env:check` | Full validation; error → exit 1 | No |
| `bun run env:check --strict` | Unused-in-code key → error | No |
| `bun run env:check --json` | Machine output for agents/CI | No |
| `bun run env:fix` | Fill missing keys in all files + regenerate `.env.example` | Yes |
| `bun run env:prune` | Remove keys not in manifest | Yes |
| `bun run env:init` | Create env files & `.gitignore` from manifest | Yes |

`--fix` never fills fake secrets. Required secrets get `<fill-me>` and emit a warning; local secrets without `devValue` are generated randomly.

---

## 8. Single Door in Code

```ts
// src/server/config/env.ts
import { z } from 'zod'

const Env = z.object({
  DATABASE_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  VITE_API_BASE_URL: z.string().url(),
})

export const env = Env.parse(process.env)
```

Rules:
- Only this module reads `process.env` directly.
- The rest of the app imports `env`.
- `VITE_*` is accessed on the client via `import.meta.env.VITE_*` (only client scope).
- No server secret may be imported by client code.

---

## 9. Git & CI

`.gitignore` (minimum):

```gitignore
.env
.env.*
!.env.example
!.env.manifest.json
```

CI/pre-commit:

```bash
bun run env:check --strict
```

Real values are stored in a secret manager / CI secrets (GitHub Actions Secrets/Variables per environment), not in repo.

---

## 10. Review Checklist (Reject PR If Fails)

- [ ] New env key exists in `config/env.manifest.json`.
- [ ] `bun run env:check` passes.
- [ ] All env files have the same key set (no "example only").
- [ ] No dead key left after rename/delete (`env:prune`).
- [ ] No secret value in `.env.example` or client code.
- [ ] No server secret using `VITE_`/`PUBLIC_` prefix.
- [ ] No scattered `process.env.X` outside config module.
- [ ] Documentation changes the manifest, not random `.env` files.

---

## 11. Summary

Manifest is the contract. Env files are derivatives. `env:check` is the gate. **No key is added, renamed, or removed without touching the manifest and syncing all files.**
