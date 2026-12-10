# ⚡ Senior Dev Blueprint (`senior-dev-blueprint`)

> **The Signature Developer Blueprint & Universal AI Agent Skill by Rasyiqi**

[![npm](https://img.shields.io/npm/v/@rasyiqism/senior-dev-blueprint.svg)](https://www.npmjs.com/package/@rasyiqism/senior-dev-blueprint)
[![Runtime](https://img.shields.io/badge/Runtime-Bun-f472b6.svg)](https://bun.sh)
[![Frontend](https://img.shields.io/badge/Frontend-Vue%203%20%7C%20Tailwind%20v4-42b883.svg)](https://vuejs.org)
[![Database](https://img.shields.io/badge/ORM-Drizzle-c084fc.svg)](https://orm.drizzle.team)
[![Multi-Agent](https://img.shields.io/badge/Compatibility-Universal%20Agents-emerald.svg)](https://github.com/rasyiqism/Senior-Dev-Blueprint)
[![License](https://img.shields.io/badge/License-MIT-gray.svg)](LICENSE)

Repositori ini merangkum seluruh keahlian, filosofi rekayasa perangkat lunak, dan cetak biru arsitektur (*engineering blueprint*) standar **Rasyiqi**. 

Skill ini berfungsi sebagai *second brain* bagi coding agent berbasis AI—seperti **Google Antigravity**, **Claude Code**, **Cursor**, **OpenAI Codex**, **GitHub Copilot**, **Cline**, dan **Roo Code**—maupun bagi developer saat merancang, membangun, dan menyempurnakan aplikasi web full-stack, SaaS, dan antarmuka mobile agar langsung menghasilkan kode yang berstandar produksi tinggi, hemat memori, dan bebas dari desain AI generik (*anti-slop*).

---

## 🎯 Mengapa Repositori Ini Ada?

Saat membangun aplikasi baru dari nol atau bekerja bersama asisten AI:
- ❌ **AI Slop & UI Dingin**: Tampilan antarmuka generik yang membosankan (gradasi ungu/pink klise, card-in-card bertingkat, mengabaikan ergonomi sentuh mobile).
- ❌ **Arsitektur Rapuh**: File monolitik raksasa (>400 baris), circular dependency, mutasi database tanpa transaksi atomik, dan cache stampede (*thundering herd*).
- ❌ **Resource Bloat**: Konsumsi RAM server meledak di VPS hemat resource ($4/bulan, 1 vCPU, 1 GB RAM).
- ❌ **Celah Keamanan Tipikal**: Kerentanan SSRF pada outbound fetcher, celah IDOR pada endpoint multi-tenant, dan replay attack pada webhook.

**Senior Dev Blueprint** memastikan agen AI dan pengembang langsung menerapkan hukum rekayasa terbaik sejak baris kode pertama.

---

## 🌐 Kompatibilitas Multi-Agent

Skill ini dirancang fleksibel dan dapat langsung digunakan di berbagai coding agent terkemuka:

| Coding Agent / Platform | Jalur Konfigurasi Global | Jalur Proyek Workspace |
|---|---|---|
| **Universal Agent Standard** | `~/.agents/skills/senior-dev-blueprint` | `.agents/skills/senior-dev-blueprint` |
| **Google Antigravity & Gemini CLI** | `~/.gemini/config/skills/senior-dev-blueprint` | `.agents/skills/senior-dev-blueprint` atau `.gemini/skills/` |
| **Claude Code (Anthropic)** | `~/.claude/skills/senior-dev-blueprint` | `.claude/skills/senior-dev-blueprint` atau `.agents/skills/` |
| **Cursor AI** | `~/.cursor/skills/senior-dev-blueprint` | `.cursor/skills/senior-dev-blueprint` atau `.agents/skills/` |
| **OpenAI Codex CLI** | `~/.codex/skills/senior-dev-blueprint` | `.codex/skills/senior-dev-blueprint` atau `.agents/skills/` |
| **GitHub Copilot, Roo Code, Cline** | Lingkungan standar | `.agents/skills/senior-dev-blueprint` |

---

## 📁 Struktur Repositori

```text
senior-dev-blueprint/
├── SKILL.md                         # Manifest utama instruksi skill yang dibaca agen AI
├── README.md                        # Dokumentasi repositori dan panduan penggunaan
├── LICENSE                          # Lisensi resmi (MIT)
│
├── references/                      # Panduan teknis mendalam per domain (dibaca on-demand)
│   ├── engineering-judgment.md      # Pillar 0: cara kerja senior — pola repo, dependency, diff, rollback, judgment FE/BE
│   ├── design-system.md             # Token CSS semantik, radius konsentris, spacing grid
│   ├── ui-ux-craft.md               # Standar visual tajam, 5 state, data asli, tipografi, anti-slop, micro-interactions
│   ├── ui-consistency-memory.md     # Manifest UI sebagai memori lintas sesi: reuse, token, state, ui:check
│   ├── ux-interaction-design.md     # Alur tugas, siklus state, aksesibilitas keyboard/fokus, onboarding first-run
│   ├── open-layout-mobile-first.md  # Hukum anti-box, mobile full-edge & mobile-first app
│   ├── style-library.md             # Registry gaya bernama (SIG-01, SIG-02, ...) & aturan pemilihan
│   ├── style-catalog.md             # 100 gaya kombinatif anti-slop (reference-only, tidak sedetail SIG-01)
│   ├── style-template.md            # Template penambahan gaya baru
│   ├── signature-taste-warm-amber.md# Gaya khas SitusBisnis: slate + amber, hairline rail, hero type-led
│   ├── android-ui-ux-craft.md       # Ergonomi sentuh mobile (60% zone), bottom-sheet, edge-to-edge
│   ├── architecture-patterns.md     # Domain-driven modularity, cache SWR, no-FK, ACID, kontrak API, query/index, data lifecycle
│   ├── codebase-structure-modularity.md # Hukum struktur: file map, budget baris, satu arah, anti-barrel
│   ├── frontend-architecture.md     # Kepemilikan state, kontrak composable, error boundary, form, performa klien
│   ├── seed-first-law.md            # Data demo wajib lewat seed: deterministik, idempoten, anti-hardcode
│   ├── env-config-sync.md           # Manifest env tunggal: drift, key mati, secret bocor, scope client
│   ├── stack-tooling.md             # Pilih stack dari batasan: ranking irit resource, topologi deploy, SEO, tradeoff ke user
│   ├── security-compliance.md       # Safe outbound fetcher (anti-SSRF), anti-IDOR, HMAC, log/PII hygiene, rate limit
│   ├── auth-rbac-session.md         # Sesi opaque, argon2id, RBAC default-deny, CSRF, API token, OAuth, multi-actor, deletion
│   ├── testing-strategy.md          # Piramida unit/integration/E2E, test DB, determinisme, coverage gate
│   ├── deployment-cicd.md           # CI (GH Actions/provider user), prebuilt image→VPS, secrets, rollback, release notes
│   ├── observability.md             # Log terstruktur + trace ID, metrics RED/USE, health, audit, alert, manual recovery
│   ├── background-jobs-queue.md     # Queue Postgres, SKIP LOCKED, idempoten, backoff, dead letter, retry manual
│   ├── transactional-email.md       # SPF/DKIM/DMARC, queue email, escaping, suppression
│   ├── zero-bug-lifecycle.md        # Playbook 5 tahap (0 sampai rilis) & audit pencegah bug berulang
│   ├── modular-i18n.md              # Partisi kamus per domain, FCP-first bundle chunking
│   └── performance-lighthouse-seo.md# Core Web Vitals (LCP < 1.2s, CLS 0), skor Lighthouse 100
│
├── assets/                          # Komponen, boilerplate & modul siap pakai
│   ├── AppIcon.vue                  # Wrapper tipis: ukuran, duotone, viewBox & delegasi ke registry
│   ├── icons/                       # 7 komponen kategori ikon + registry.ts (peta nama → komponen)
│   ├── scaffold/                    # Shell proyek yang bisa langsung `bun run dev` (Vite, TS, Drizzle, App)
│   ├── BottomSheet.vue              # Modal Bottom Sheet mobile dengan drag handle & swipe-to-dismiss
│   ├── AppToast.vue                 # Toast notifikasi taktil dengan dukungan aksi Undo instan
│   ├── useToast.ts                  # Composable manajemen state toast (antarmuka Undo > konfirmasi)
│   ├── sanitize.ts                  # Sanitasi HTML & CSS unicode escape guard (DOM + SSR fallback)
│   ├── apiClient.ts                 # API client retry idempoten & SingleFlight refresh mutex
│   ├── design-system.css            # Token semantic theme Tailwind CSS v4
│   ├── design-system-warm-amber.css # Preset Warm Amber Editorial (SitusBisnis) siap impor
│   ├── inMemoryCache.ts             # Cache SingleFlight SWR anti-cache-stampede
│   ├── safeOutboundUrl.ts           # Validator URL, redirect-safe fetch & proxy-safe resolveClientIp
│   ├── verifyWebhookHmac.ts         # Verifikasi HMAC UTF-8 safe, currency/amount check & replay guard
│   ├── db-schema-starter.ts         # Pola skema & transaksi Drizzle ORM tanpa foreign key
│   ├── db-schema-check.ts           # Checker no-FK (db:check) + audit index kolom relasi
│   ├── seed-starter.ts              # Seed deterministik + idempoten, guard produksi, CLI --reset
│   ├── env.manifest.json            # Kontrak env: scope, secret, required, default, devValue
│   ├── env-check.ts                 # Checker env: drift, orphan, duplikat, secret, unused (--fix/--prune)
│   ├── structure.config.json        # Batas baris, layer rule & alias untuk structure:check
│   ├── structure-check.ts           # Checker struktur (structure:check): budget, siklus, barrel, layer
│   ├── ui-manifest.json             # Template memori UI (docs/ui-manifest.json): komponen, pola, halaman
│   ├── split-locales.ts             # Skrip generator partisi kamus i18n
│   └── i18n-add.ts                  # CLI helper penambah kunci terjemahan
│
├── scripts/                         # Skrip otomasi & instalasi
│   ├── init-project.sh              # Scaffolder proyek baru lengkap dengan struktur & assets
│   ├── install-globally.sh          # Pasang global ke seluruh agent yang terpasang
│   ├── install-to-workspace.sh      # Pasang lokal ke direktori proyek workspace
│   ├── ui-manifest.ts               # Checker docs/ui-manifest.json (ui:check) + audit hex/arbitrary
│   └── validate-skill.ts            # Skrip validasi integritas tautan, format & perizinan
│
├── evals/                           # Evaluasi & benchmark pemicu agen AI
│   └── evals.json                   # Skenario pengujian prompt positif dan negatif
│
├── CHANGELOG.md                     # Riwayat perubahan (Keep a Changelog)
├── CONTRIBUTING.md                  # Aturan kontribusi + Conventional Commits
├── SECURITY.md                      # Kebijakan pelaporan kerentanan
└── .github/                         # CI, release, publish, governance
    ├── workflows/ci.yml             # Validasi skill + smoke test scaffold
    ├── workflows/commitlint.yml     # Conventional Commits check (PR)
    ├── workflows/release.yml        # Tag -> draft GitHub Release + auto-notes
    ├── workflows/publish.yml        # Publish npm saat release dipublish
    ├── dependabot.yml               # Update dependency/actions
    └── CODEOWNERS                   # Owner review default
```

---

## 🧭 Ringkasan Pilar Rekayasa Rasyiqi

Detail lengkap masing-masing pilar tersimpan pada dokumen di folder [`references/`](./references/):

| Pilar | Fokus Rekayasa | Dokumen Rujukan |
|---|---|---|
| **🧠 Cara Kerja Senior (Pillar 0)** | Baca sebelum tulis, ikuti pola repo, dependency restraint, diff terkecil, commit per checkpoint, two-way vs one-way door, pushback + solusi non-kode, debugging metodis, verifikasi jujur | [engineering-judgment.md](references/engineering-judgment.md) |
| **🎨 UI/UX & Design System** | Anti-slop, open layout anti-box, mobile full-edge, hairline grid, bottom-sheet, ketahanan data asli | [ui-ux-craft.md](references/ui-ux-craft.md), [design-system.md](references/design-system.md), [open-layout-mobile-first.md](references/open-layout-mobile-first.md) |
| **🧩 UI Consistency & Memory** | `docs/ui-manifest.json` sebagai memori: reuse before create, varian bukan klon, token, state matrix, `ui:check` | [ui-consistency-memory.md](references/ui-consistency-memory.md) |
| **🧭 UX Interaction Design** | Alur tugas & IA, umpan balik async, skeleton vs spinner, undo vs konfirmasi, keyboard/fokus/live region, onboarding first-run | [ux-interaction-design.md](references/ux-interaction-design.md) |
| **📱 Native Mobile Craft** | Ergonomi sentuh 60% bawah layar, gestur drawer/swipe, full-bleed status bar, proteksi RAM <80MB | [android-ui-ux-craft.md](references/android-ui-ux-craft.md) |
| **🎭 Signature Style Library** | Pilih 1 gaya per brief (SIG personal) + 100 gaya kombinatif reference-only (card/section/micro-UI), anti-slop | [style-library.md](references/style-library.md), [style-catalog.md](references/style-catalog.md), [signature-taste-warm-amber.md](references/signature-taste-warm-amber.md) |
| **🏗️ Arsitektur Sistem** | Domain-driven modularity, batas file <400 baris, no-FK di database, transaksi ACID atomik, kontrak API & backward compatibility, disiplin query/index, backfill/soft delete/orphan cleanup, UTC & uang integer, event out-of-order | [architecture-patterns.md](references/architecture-patterns.md) |
| **🧠 Frontend Architecture** | Satu pemilik per state, server state ≠ UI state, kontrak composable, error boundary, form satu schema, anti waterfall & re-render boros | [frontend-architecture.md](references/frontend-architecture.md) |
| **🌱 Seed-First Data** | Data demo hanya di seed; deterministik, idempoten, guard produksi, empty state nyata | [seed-first-law.md](references/seed-first-law.md) |
| **🔐 Env Single-Source** | Manifest sebagai kontrak: anti-drift, hapus key mati, secret tak bocor, scope client aman; value env/secret CI/CD di GitHub Secrets/Variables | [env-config-sync.md](references/env-config-sync.md) |
| **⚡ Stack & Resource** | Bun-first, ranking irit RAM/CPU, Astro/Nuxt/Vue per kebutuhan render, satu container vs microservice, anggaran resource & biaya API terukur, tradeoff ke user | [stack-tooling.md](references/stack-tooling.md) |
| **🛡️ Zero-Trust Security** | Anti-SSRF safe outbound fetcher, anti-IDOR tenant guard, raw-body HMAC webhook signature, zero-trust field otoritatif, log/PII hygiene, rate limit | [security-compliance.md](references/security-compliance.md) |
| **🔐 Auth & Sesi** | Sesi opaque `__Host-`, argon2id, RBAC default-deny, tenant dari membership, CSRF, API token, simetri multi-actor, hapus akun/data | [auth-rbac-session.md](references/auth-rbac-session.md) |
| **🧪 Testing Strategy** | Piramida unit/integration/E2E, test DB nyata, determinisme, coverage gate, flaky policy | [testing-strategy.md](references/testing-strategy.md) |
| **🚢 Deploy & CI/CD** | Build di CI (GitHub Actions/provider user) → prebuilt image (tag+digest) dipull ke server/VPS; migrasi expand→contract, rollback, secrets di GitHub, release notes lengkap + changelog auto dari commit | [deployment-cicd.md](references/deployment-cicd.md) |
| **📡 Observability** | Log JSON + `requestId`/`traceId` lintas service, RED/USE metrics, health/readiness, audit log, alert + runbook, manual recovery | [observability.md](references/observability.md) |
| **⚙️ Background Jobs** | Queue Postgres `SKIP LOCKED`, idempoten, backoff+jitter, dead letter, outbox, cron, retry manual teraudit | [background-jobs-queue.md](references/background-jobs-queue.md) |
| **✉️ Transactional Email** | SPF/DKIM/DMARC, queue + `email_log`, escaping, suppression bounce/complaint | [transactional-email.md](references/transactional-email.md) |
| **🚀 Lighthouse & i18n** | Target skor 100/100, Core Web Vitals ketat (LCP < 1.2s, CLS 0), kamus modular per domain | [performance-lighthouse-seo.md](references/performance-lighthouse-seo.md), [modular-i18n.md](references/modular-i18n.md) |

---

## 🚀 Cara Penggunaan & Instalasi

### 1. Instal via npm (Paling Cepat)
```bash
# Pasang ke workspace saat ini (.agents, .claude, .cursor, .gemini, .codex)
npx @rasyiqism/senior-dev-blueprint

# Pasang ke proyek tertentu
npx @rasyiqism/senior-dev-blueprint install /path/ke/proyek

# Pasang untuk semua agent di komputer ini
npx @rasyiqism/senior-dev-blueprint install --global
```
*Installer menyalin seluruh isi skill (`SKILL.md`, `references/`, `assets/`, `scripts/`, `evals/`) ke folder skill tiap agent—bukan symlink ke `node_modules`—sehingga skill tetap terbaca walau dependency dihapus. Jalankan ulang perintah ini setiap kali package diperbarui.*

### 2. Kloning Repositori
```bash
git clone https://github.com/rasyiqism/Senior-Dev-Blueprint.git senior-dev-blueprint
cd senior-dev-blueprint
chmod +x ./scripts/*.sh
```

### 3. Scaffold Proyek Baru Secara Instan
Untuk langsung membuat kerangka proyek baru dengan seluruh struktur folder dan modul standar:
```bash
./scripts/init-project.sh /path/ke/proyek-baru
```
*Perintah ini otomatis membuat struktur folder `src/client`, `src/server`, menyalin komponen dari `assets/`, menyiapkan shell Vite + Vue + TypeScript + Drizzle (`index.html`, `vite.config.ts`, `tsconfig.json`, `drizzle.config.ts`, `main.ts`, `App.vue`) sehingga `bun run dev` langsung jalan, membuat `package.json` starter berbasis Bun + Tailwind v4 + Drizzle, menyiapkan baseline deploy (Dockerfile + docker-compose + workflow CI/release-image + runbook), dan langsung menautkan skill ke workspace tersebut.*

### 4. Pasang Secara Global (Untuk Semua Agent di Komputer)
Jalankan skrip ini untuk menautkan skill ke **semua coding agent** di komputer Anda:
```bash
./scripts/install-globally.sh
```
*Skill akan langsung terdaftar di `~/.gemini/config/skills/senior-dev-blueprint`, `~/.claude/skills/senior-dev-blueprint`, `~/.cursor/skills/senior-dev-blueprint`, `~/.codex/skills/senior-dev-blueprint`, dan `~/.agents/skills/senior-dev-blueprint`.*

### 5. Pasang ke Proyek Workspace Tertentu
Untuk menautkan skill khusus ke dalam suatu folder proyek:
```bash
./scripts/install-to-workspace.sh /path/ke/proyek-anda
```

### 6. Validasi Integritas Skill
Jalankan pengujian integritas untuk memastikan tidak ada tautan yang rusak dan seluruh format terpenuhi:
```bash
bun scripts/validate-skill.ts
```

---

## 📦 Rilis & Deploy

- Commit per checkpoint dengan **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`) agar changelog bisa di-auto-generate.
- Rilis lewat tag `vX.Y.Z` (hijau di CI). Workflow release membuat draft GitHub Release dengan **auto-notes dari commit**; maintainer melengkapi ringkasan/breaking change/migrasi env-DB/verifikasi sebelum publish.
- CI/CD build **sekali** menghasilkan prebuilt OCI image (tag + digest) lalu push ke registry; deploy ke server/VPS = **pull image** (bukan build/git-pull di server). Rollback = pindah digest sebelumnya.
- Nilai env/secret yang dibutuhkan disimpan di **GitHub Actions Secrets/Variables** per environment (selaras `config/env.manifest.json`), bukan di repo/release notes. Lihat [CONTRIBUTING.md](CONTRIBUTING.md) dan [CHANGELOG.md](CHANGELOG.md).

## 🤖 Menjalankan Melalui Coding Agent AI

Setelah terpasang, cukup panggil skill dalam percakapan dengan AI pilihan Anda:

- **Google Antigravity & Gemini CLI**:
  > *"Gunakan standar senior-dev-blueprint untuk merancang arsitektur modul autentikasi dan billing ini."*
- **Claude Code (Anthropic)**:
  > *"Follow the senior-dev-blueprint blueprint to implement the product catalog and apply anti-slop UI tokens."*
- **Cursor AI**:
  > *"Gunakan panduan senior-dev-blueprint untuk refactor schema database dan tambahkan SingleFlight SWR cache."*
- **OpenAI Codex / Copilot / Cline / Roo Code**:
  > *"Apply the rules in .agents/skills/senior-dev-blueprint to build this feature."*

---

## 📄 Lisensi

Dilisensikan di bawah [MIT License](LICENSE). Dibuat dengan dedikasi oleh [Rasyiqi](https://github.com/rasyiqism).
