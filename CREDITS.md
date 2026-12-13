# Credits & Third-Party Notices

Senior Dev Blueprint is licensed under [MIT](LICENSE). It builds on the tools, formats, and standards below. Each remains under its own license and copyright; this project does not claim ownership of them.

No third-party source is vendored into `assets/` or `scripts/` unless explicitly noted. The skill *references* the recommended stack and verification tools instead of bundling them.

---

## 1. Dependencies Used by This Skill

These packages are used by the skill's own scripts and assets. They are declared in [`package.json`](package.json) and installed with `bun install`.

| Tool | Version | License | Author | Used for |
| :--- | :--- | :--- | :--- | :--- |
| [TOON](https://toonformat.dev) — [`@toon-format/toon`](https://github.com/toon-format/toon) | `4.4.0` | MIT | Johann Schopplich | Compacting structured payloads (`docs/ui-manifest.json`, LLM prompts) into token-efficient TOON via [`assets/toonPayload.ts`](assets/toonPayload.ts) |
| [InstructCanvas](https://github.com/crediblemark-official/icvs) — [`icvs-wasm`](https://www.npmjs.com/package/icvs-wasm) | `0.2.2` | MIT | [crediblemark-official](https://github.com/crediblemark-official) | Validating [`workflows/blueprint.icvs`](workflows/blueprint.icvs) and compiling it into [`references/workflow-dag.md`](references/workflow-dag.md) via [`scripts/sync-icvs.ts`](scripts/sync-icvs.ts) |

Their license texts remain with their packages. If you redistribute a build that includes their code, keep the upstream copyright and license notices.

---

## 2. Standards and Formats

| Standard | Owner | Why it is credited |
| :--- | :--- | :--- |
| [Agent Skills](https://agentskills.io) | Agent Skills community | The skill manifest, discovery, and packaging format this project follows. |
| TOON (Token-Oriented Object Notation) | Johann Schopplich / TOON contributors | The serialization format used for compact, lossless model payloads. |
| InstructCanvas (`.icvs`) | InstructCanvas contributors | The DAG-based instruction format used for the execution workflow. |

---

## 3. Recommended Stack (Referenced, Not Bundled)

The blueprint recommends these tools for greenfield work and generates a starter `package.json` that uses them. They are not included in this repository.

| Tool | Role in the blueprint | Link |
| :--- | :--- | :--- |
| **Bun** | Runtime, package manager, test runner | [bun.sh](https://bun.sh) |
| **Vue 3** | Frontend framework | [vuejs.org](https://vuejs.org) |
| **Vite** | Build tool and dev server | [vite.dev](https://vite.dev) |
| **Tailwind CSS v4** | Styling system | [tailwindcss.com](https://tailwindcss.com) |
| **Drizzle ORM** | Typed database access and migrations | [orm.drizzle.team](https://orm.drizzle.team) |
| **PostgreSQL** | Relational database | [postgresql.org](https://www.postgresql.org) |

Product names, logos, and trademarks belong to their respective owners. Mention of a tool does not imply endorsement or sponsorship.

---

## 4. Verification and Operations Tooling Referenced in the Guides

The playbook tells agents to use these tools when the task calls for them. They are not dependencies of this skill.

| Tool | Used for | Link |
| :--- | :--- | :--- |
| **Lighthouse** | Performance, accessibility, SEO, and best-practice audits | [developer.chrome.com/docs/lighthouse](https://developer.chrome.com/docs/lighthouse) |
| **axe-core** | Automated accessibility checks | [github.com/dequelabs/axe-core](https://github.com/dequelabs/axe-core) |
| **Playwright** | Browser automation and end-to-end verification | [playwright.dev](https://playwright.dev) |
| **Chrome DevTools** | Runtime inspection, network, and device emulation | [developer.chrome.com/docs/devtools](https://developer.chrome.com/docs/devtools) |
| **Sentry** | Error and performance monitoring | [sentry.io](https://sentry.io) |
| **GitHub Actions** | CI/CD pipelines and release automation | [github.com/features/actions](https://github.com/features/actions) |
| **Docker** | Reproducible images and deployment artifacts | [docker.com](https://www.docker.com) |

---

## 5. Attribution Rules for Contributors

When adding a new third-party dependency, template, or copied snippet:

1. Add it to this file with its name, version, license, author, and link.
2. Keep the upstream license header in any copied source file.
3. Do not vendor code with an incompatible or unclear license.
4. Do not use third-party logos or trademarks as if they were this project's own.
5. If a dependency is removed, remove its credit entry in the same change.

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the general contribution rules.

---

## 6. License

This project is released under the [MIT License](LICENSE). Third-party components remain under their own licenses. Nothing in this file changes or overrides those licenses.
