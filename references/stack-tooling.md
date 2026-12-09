# Rasyiqi Tech Stack & Tooling Guidelines

This document outlines the standard technology stack, tool configurations, and developer workflows enforced in Rasyiqi projects.

---

## 1. Runtime & Package Management: **Bun**

We standardize on **Bun** across all environments (development, testing, scripting, production).

### Why Bun?
- Instant zero-overhead startup and execution.
- Native TypeScript execution without transpile steps (`bun ./scripts/my-script.ts`).
- Blazing-fast test runner (`bun test`).
- Native cryptographic primitives (`Bun.password`, `Bun.CryptoHasher`).

### Standard `package.json` Scripts
```json
{
  "scripts": {
    "dev:server": "bun run --watch src/server/index.ts",
    "dev:client": "vite",
    "clean": "rm -rf node_modules/.vite dist",
    "build": "bun run locales:build && vite build",
    "preview": "vite preview",
    "start": "bun run src/server/index.ts",
    "db:generate": "drizzle-kit generate",
    "db:push": "drizzle-kit push",
    "db:seed": "bun run src/server/db/seed.ts",
    "typecheck": "bun run locales:build && tsc --noEmit",
    "locales:build": "bun ./scripts/split-locales.ts",
    "i18n:add": "bun ./scripts/i18n-add.ts",
    "test": "bun test src/__tests__/unit --timeout 30000 --parallel=1",
    "test:unit": "bun test src/__tests__/unit --timeout 30000 --parallel=1"
  }
}
```

---

## 2. Frontend: Vue 3 (Composition API) + TypeScript

### Strict Rules:
1. **`<script setup lang="ts">` exclusively**: Never use Options API (`export default { data() ... }`).
2. **Type-Safe Props and Emits**:
   ```vue
   <script setup lang="ts">
   interface Props {
     title: string;
     amount: number;
     status?: 'PENDING' | 'PAID' | 'EXPIRED';
   }

   const props = withDefaults(defineProps<Props>(), {
     status: 'PENDING'
   });

   const emit = defineEmits<{
     (e: 'update', id: string): void;
     (e: 'close'): void;
   }>();
   </script>
   ```
3. **Reusable Composables**: Extract complex reactive logic into clean composables placed in `src/client/composables/`:
   - `useCurrency()` for localized rupiah/dollar formatting.
   - `useToast()` for uniform tactile feedback.
   - `useAuth()` for session status, token handling, and role verification.

---

## 3. CSS: Tailwind CSS v4

Tailwind CSS v4 is used with CSS-first configuration and `@theme` directives.

### Best Practices:
- Keep styles strictly utility-based. Do not write custom CSS classes unless creating complex keyframe animations.
- Use arbitrary values sparingly; prefer semantic design tokens (`bg-neutral-50 dark:bg-neutral-900`, `border-neutral-200 dark:border-neutral-800`).
- Use container queries (`@sm:`, `@md:`, `@lg:`) for reusable UI widgets and blocks that must adapt to their container width rather than viewport width.

---

## 4. Database & ORM: Drizzle ORM

Drizzle provides end-to-end TypeScript safety with zero runtime code generation overhead.

### Schema Definition Standards:
- Tempatkan schema inti/shared di `src/server/db/schema.ts`; tabel milik satu domain boleh hidup di `src/server/modules/<domain>/schema.ts`. Seed mengikuti aturan yang sama: orchestrator di `src/server/db/seed.ts` (lihat [Seed-First Data Law](./seed-first-law.md)).
- Selalu pakai primary key UUID bertipe `text` dengan default `gen_random_uuid()` (atau `defaultRandom()`), konsisten dengan starter [`db-schema-starter.ts`](../assets/db-schema-starter.ts).
- Explicitly define `created_at` and `updated_at` timestamps on all business entities.
- Store monetary values as integers (e.g., IDR in full units, USD in cents) to prevent floating-point rounding errors.
- **NO FOREIGN KEY CONSTRAINTS (Application-Level Integrity)**:
  - **Dilarang memakai foreign key constraint di database** (`.references()`, `FOREIGN KEY ... REFERENCES`).
  - Kolom relasi didefinisikan sebagai kolom biasa bertipe (misal `userId: text('user_id').notNull()`) dan diberi index eksplisit.
  - Validasi keberadaan entitas relasi dan integritas data dikelola sepenuhnya di **Application Layer** dalam transaksi atomik (`db.transaction`).
  - **Alasan**: Menghindari *lock contention* pada tabel rujukan saat traffic tinggi, memudahkan sharding/pemisahan database, mempercepat proses migrasi tanpa constraint locks, dan mencegah bencana `CASCADE DELETE` yang tidak sengaja menghapus data finansial penting.

```typescript
import { pgTable, text, timestamp, integer, boolean, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const orders = pgTable('orders', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`),
  storeId: text('store_id').notNull(), // No .references() - Plain indexed column
  buyerEmail: text('buyer_email').notNull(),
  totalAmount: integer('total_amount').notNull(), // in whole IDR
  status: text('status').notNull().default('PENDING'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => [
  index('orders_store_id_idx').on(table.storeId)
]);
```

---

## 5. Zero-Tolerance Quality Gates & Git Automation (Husky, Lint, Typecheck)

Standar Rasyiqi adalah **Zero Tolerance**: Tidak ada kompromi terhadap peringatan TypeScript atau linter.

### A. Strict Typecheck & Linting
- **`tsc --noEmit` Wajib 0 Error**: Kompilasi TypeScript wajib lolos tanpa satu pun kesalahan tipe.
- **Strict ESLint / Linter Wajib 0 Error**:
  - ❌ **DILARANG KERAS `eslint-disable`**: Dilarang menggunakan komentar `// eslint-disable-next-line` atau `/* eslint-disable */` untuk menyembunyikan masalah!
  - ❌ **DILARANG `@ts-ignore` / `@ts-nocheck`**: Dilarang membungkam compiler TypeScript.
  - ❌ **DILARANG `any` Liar**: Dilarang memakai tipe `any` sembarangan sebagai jalan pintas.
- **"Solve, Don't Hide"**: Selesaikan masalah hingga ke akar penyebabnya (*solve the root cause*), jangan pernah menyapu bug ke bawah karpet!

### B. Otomasi Git Hooks dengan Husky
Gunakan **Husky** untuk mengunci komitmen kode berkualitas sebelum masuk ke repositori git:
- **`pre-commit` Hook**:
  ```bash
  #!/usr/bin/env sh
  . "$(dirname -- "$0")/_/husky.sh"

  bun run locales:build
  bun run typecheck
  bun run lint
  ```
- **`pre-push` Hook**:
  ```bash
  #!/usr/bin/env sh
  . "$(dirname -- "$0")/_/husky.sh"

  bun run test:unit
  ```

Dengan hook ini, git commit otomatis ditolak jika ada satu pun tipe error atau pelanggaran linter.

### C. Fast Automated Unit Tests & Test Coverage Mandate
- **Unit Test Komprehensif**: Seluruh logika bisnis kritis (kalkulasi finansial, kupon, verifikasi signature HMAC, middleware otorisasi, sanitasi input) wajib memiliki pengujian unit di `src/__tests__/unit/`. Piramida lengkap, test DB nyata, determinisme, dan kebijakan flaky test ada di [Testing Strategy](./testing-strategy.md).
- **Wajib Monitor Test Coverage**:
  - Jalankan pengujian cakupan kode menggunakan `bun test --coverage`.
  - Fokus cakupan utama:
    - **Logic Coverage $\ge 85\%$** untuk modul kalkulasi finansial, kuota, dan state machine pesanan.
    - **Security Coverage 100%** untuk fungsi verifikasi signature HMAC, validator URL anti-SSRF, dan tenant guard multi-tenant anti-IDOR.
  - Setiap bug yang ditemukan wajib dibuatkan *regression test case* baru sebelum bug diperbaiki (*Test-Driven Bug Fixing*).
- Pengujian dijalankan menggunakan `bun test` dengan target durasi eksekusi cepat di bawah 30 detik.

### D. End-to-End (E2E) Integration Testing
Unit test terisolasi tidak cukup untuk menjamin keandalan sistem produksi. Wajib jalankan pengujian aliran penuh hulu-ke-hilir:
- **E2E Test Suites**: Disimpan di `src/__tests__/e2e/`.
- **Skenario Wajib Diuji**:
  1. *Complete Checkout Flow*: Pembeli memilih produk $\to$ membuat pesanan $\to$ simulasi webhook pembayaran terverifikasi HMAC $\to$ settlement saldo merchant bertambah $\to$ akses produk digital terbuka.
  2. *Authentication & Session Lifecycle*: Registrasi $\to$ login $\to$ proteksi rute terotentikasi $\to$ rotasi sesi $\to$ logout bersih.
  3. *Tenant Isolation E2E*: Memastikan merchant A tidak pernah bisa membaca atau memanipulasi data milik merchant B melalui API.
- Jalankan via `bun test src/__tests__/e2e/` sebelum rilis atau deployment produksi.

### E. Catat Progres ke File Markdown (`.md`) Secara Persisten
Pengembangan sistem profesional **dilarang berjalan tanpa jejak dokumentasi yang transparan**:
- **Work Log & Progress File**: Setiap pengerjaan fitur besar, proses refactoring arsitektur, atau sesi perbaikan sistem wajib mencatat status dan pencapaiannya ke dalam file markdown terstruktur (misal `docs/progress.md`, `ROADMAP.md`, atau file rencana kerja di repositori).
- **Format Catatan Progres Standar**:
  1. **Tujuan & Ruang Lingkup**: Apa yang dikerjakan dan apa batasan masalahnya.
  2. **Daftar Tugas (*Checklist*)**: `[x]` untuk yang selesai, `[ ]` untuk yang tertunda.
  3. **Keputusan Rekayasa (*Architectural Decision Records - ADR*)**: Mengapa memilih solusi A dibanding solusi B.
  4. **Hasil Pengujian**: Status unit test, test coverage, dan verifikasi typecheck.
  5. **Next Steps**: Panduan jelas untuk langkah kerja berikutnya agar tidak terjadi disorientasi konteks.

### F. In-Stride Documentation Law: Dokumentasi Dibuat Berbarengan dengan Kode
Dokumentasi teknis adalah **bagian integral dari kode itu sendiri (*first-class engineering deliverable*)**, bukan pekerjaan sampingan yang ditunda-tunda hingga akhir proyek:
- ❌ **DILARANG Menunda Dokumentasi (*Documentation Debt*)**:
  - Dilarang merilis modul atau endpoint API baru tanpa memperbarui dokumentasi teknisnya seketika. Menunda dokumentasi berakibat pada dokumentasi yang basi, tidak akurat, atau bahkan tidak pernah ditulis sama sekali.
- ✅ **STANDAR WAJIB: Dokumentasi "Sambil Lalu" (Continuous In-Stride)**:
  1. **In-Code Documentation (TSDoc)**: Setiap composable, fungsi helper, interface DTO, atau service method wajib memiliki komentar TSDoc ringkas saat fungsi tersebut ditulis, menerangkan maksud bisnis (*intent*), parameter penting, dan potensi side-effect.
  2. **Technical Markdown Guides (`docs/`)**: Saat membuat fitur integrasi (misal: webhook payment gateway, modul tracking CAPI, sistem otorisasi multi-tenant), dokumen panduan di folder `docs/` wajib dibuat atau disinkronkan pada siklus pengerjaan yang sama.
  3. **Prinsip "Show, Don't Tell"**: Dokumentasi teknis wajib menyertakan contoh kode nyata yang dapat disalin (*copy-pasteable examples*), skema payload JSON, dan alur eksekusi konkret, bukan sekadar paragraf narasi kosong.

---

## 6. Higienitas Variabel Lingkungan & Anti-Polusi `.env` (Zero `.env` Bloat)

Prinsip tegas Rasyiqi: **"Jangan semuanya di-.env-kan! Hanya variabel yang benar-benar rahasia (secrets), mendesak (urgent), dan fundamental yang masuk ke `.env`."**

> Setelah menentukan variabelnya, daftarkan di `config/env.manifest.json` dan jalankan `bun run env:check`. Jangan pernah memakai `.env.example` sebagai sumber kebenaran — lihat [Env Single-Source & Sync Law](./env-config-sync.md).

### A. Apa yang BOLEH Masuk ke `.env`? (Hanya yang Urgent & Fundamental)
1. **Kredensial & Rahasia Kriptografis Sejati (*True Secrets*)**:
   - String koneksi database privat (`DATABASE_URL`).
   - Kunci enkripsi / rahasia sesi & token (`JWT_SECRET`, `SESSION_SECRET`).
   - Kunci privat atau server key API pihak ketiga (payment gateway server secret, AWS S3 secret key, Resend API key).
2. **Pembeda Lingkungan Produksi (*Core Environment Flags*)**:
   - `NODE_ENV=production` atau `APP_ENV=production`.

### B. Apa yang DILARANG Masuk ke `.env`? (Anti-Polusi `.env`)
- ❌ **DILARANG**: Memasukkan konfigurasi sepele seperti port (`PORT=3000`), URL default lokal (`APP_URL=http://localhost:3000`), atau rute internal.
  - *Standar Wajib*: Gunakan **nilai bawaan yang masuk akal (*sensible in-code defaults*)**:
    ```typescript
    // ✅ STANDAR RASYIQI: Nilai bawaan langsung di kode
    const port = Number(process.env.PORT) || 3000;
    const baseUrl = process.env.APP_URL || 'http://localhost:3000';
    ```
- ❌ **DILARANG**: Memasukkan batas waktu timeout, limit paginasi, parameter warna, label teks UI, atau toggle fitur minor ke dalam `.env`.
- ❌ **DILARANG**: Memaksa developer menyalin puluhan baris variabel non-krusial di `.env.example` hanya untuk menjalankan server lokal. Proyek yang sehat harus bisa langsung berjalan dengan konfigurasi paling mendasar (`DATABASE_URL`).

### C. Konfigurasi Dinamis Menggunakan Database Setting
Untuk konfigurasi operasional yang dapat berubah sewaktu-waktu di masa produksi (misal: toggle gateway pembayaran, batas kuota paket, template pengumuman, tag pelacakan analitik):
- Simpan di tabel database terpusat (`systemSettings` berbasis JSON terstruktur), bukan mengotori file `.env` server yang memerlukan *restart process* atau deployment ulang setiap kali diubah.

### D. Konvensi 4-File Env untuk Integrasi Sandbox & Production
Ketika aplikasi berintegrasi dengan layanan pihak ketiga yang memiliki siklus Sandbox/Staging dan Production (misal: payment gateway, ekspedisi/logistik, perbankan, SMS/WhatsApp gateway), **WAJIB menerapkan konvensi 4-file environment**:

```text
├── .env.example       # Template skema publik dengan nilai dummy/placeholder (dicomit ke git)
├── .env.sandbox       # Konfigurasi & kredensial lengkap khusus lingkungan Sandbox / Uji Coba
├── .env.production    # Konfigurasi & kredensial lengkap khusus lingkungan Live Production
└── .env               # File aktif lokal saat ini (diabaikan oleh git / .gitignore)
```

#### Aturan Pelaksanaan:
1. **`.env.example` (Template Dokumentasi & CI/CD)**:
   - Dicomit ke git sebagai sumber kebenaran (*source of truth*) seluruh variabel yang dibutuhkan sistem.
   - **DILARANG menaruh rahasia asli**. Gunakan placeholder yang jelas (`REPLACE_WITH_SANDBOX_KEY`).
2. **`.env.sandbox` (Isolasi Lingkungan Pengujian)**:
   - Berisi kredensial sandbox, URL callback uji coba, dan simulator endpoints.
   - Mengeliminasi risiko kepanikan akibat transaksi uang riil terpanggil di lingkungan development.
3. **`.env.production` (Kredensial Produksi Riil)**:
   - Berisi kunci privat produksi, URL webhook live, dan kredensial database utama.
   - Dikelola melalui secret manager atau pipeline CI/CD produksi yang terlindungi.
4. **`.env` (Active Local Working Copy)**:
   - File lingkungan aktif yang dibaca langsung oleh runtime saat proses startup default (`bun run dev`).
   - Developer dapat menyalin langsung dari sandbox untuk kebutuhan lokal harian:
     ```bash
     cp .env.sandbox .env
     ```
   - File `.env`, `.env.sandbox`, dan `.env.production` **wajib terdaftar di `.gitignore`** agar rahasia tidak pernah bocor ke repositori publik.
5. **Native Multi-Env Runner via Bun**:
   - Bun menyediakan opsi native `--env-file` tanpa memerlukan paket `dotenv` eksternal:
     ```bash
     # Jalankan dengan profil sandbox
     bun --env-file=.env.sandbox run dev

     # Jalankan dengan profil production
     bun --env-file=.env.production run start
     ```

---

## 7. Matriks Prioritas Tech Stack 1–10 (Berdasarkan Kualitas SEO & Efisiensi RAM/CPU VPS)

Dalam ekosistem rekayasa Rasyiqi, pemilihan teknologi **tidak dilakukan secara dogmatis buta**, melainkan disesuaikan dengan kebutuhan proyek nyata. Namun, setiap teknologi dinilai dan diranking secara ketat berdasarkan dua parameter non-negosiasi:

1. **Kualitas SEO & Performa Web**: Kemampuan menghantarkan HTML instan untuk bot/crawler, TTFB (<50ms), Core Web Vitals (LCP < 1.2s, CLS = 0), dan kecepatan render browser.
2. **Efisiensi RAM & CPU VPS**: Konsumsi memori minimal (bisa berjalan lancar di VPS murah $4/bulan dengan spesifikasi 1 vCPU & 1–2 GB RAM), *zero memory leak*, dan tidak memicu CPU spike saat idle maupun traffic tinggi.

---

### A. Tabel Peringkat Prioritas Stack (Tingkat 1 Hingga 10)

| Peringkat | Layer & Teknologi | Skor SEO | Efisiensi RAM/CPU VPS | Alasan Rekayasa & Rekomendasi Kasus |
| :---: | :--- | :---: | :---: | :--- |
| **P-1** | **Drizzle ORM** (+ PostgreSQL / SQLite) | 10 / 10 | **10 / 10** (~0 MB ORM; +8–14 MiB saat pool DB aktif) | **Prioritas Utama Database**. Zero runtime overhead. Query builder murni yang menghasilkan raw SQL string. Mengeliminasi lock contention (no database foreign keys) dan tidak memakan RAM server. |
| **P-1** | **Bun Runtime** | 10 / 10 | **10 / 10** (~9–17 MB idle; ~33 MB @100 rps dengan Postgres) | **Prioritas Utama Runtime**. Start instan, native TypeScript tanpa build step lambat, ±2× lebih hemat RAM dan ±2,5× throughput dibanding Node.js (§8.B.2–B.3). Menangani ribuan req/sec di VPS 1 vCPU. |
| **P-1** | **Tailwind CSS v4** | 10 / 10 | **10 / 10** (0 MB runtime) | **Prioritas Utama Styling**. CSS-first compiler, menghasilkan bundle CSS mungil (<15KB) tanpa class tak terpakai, mengeliminasi render-blocking resource pada skor Lighthouse. |
| **P-1** | **Vue 3 (Vite) + Bot Prerender** / **Astro** / **Nuxt 3 SSG** | **10 / 10** | **9.5 / 10** (~28 KB gzip SPA; 0 KB JS untuk halaman Astro statis) | **Prioritas Utama Frontend**. Untuk web publik/blog/landing gunakan Astro/Nuxt SSG (HTML murni di awal). Untuk SaaS interaktif gunakan Vue 3 Composition API dengan bot prerender middleware. |
| **P-1** | **Elysia.js / Hono** (di atas Bun) | 10 / 10 | **10 / 10** (TTFB < 5ms) | **Prioritas Utama Web Framework**. Type-safe end-to-end, ultra-ringan, tidak membutuhkan reflection metadata yang membebani CPU. |
| **P-2** | **Kysely (TypeScript SQL Builder)** | 9.5 / 10 | **9.5 / 10** (~0 MB runtime) | Sangat baik sebagai alternatif Drizzle jika proyek membutuhkan query builder SQL bertipe murni tanpa abstraksi schema-as-code. |
| **P-3** | **Svelte 5 / SvelteKit** | 9.5 / 10 | 9.0 / 10 (~20 KB gzip) | Pilihan sangat baik untuk frontend web publik. Reaktif tanpa virtual DOM, bundle kecil, dan ramah SEO. |
| **P-4** | **Node.js LTS + Fastify** | 8.5 / 10 | 7.6 / 10 (~18–33 MB idle; ~69 MB @100 rps dengan Postgres) | Pilihan alternatif jika VPS belum mendukung Bun dan terpaksa menggunakan ekosistem Node.js tradisional. |
| **P-5** | **PostgreSQL Raw SQL (`postgres.js`)** | 9.5 / 10 | 9.5 / 10 (~5 MB RAM) | Sangat cepat dan efisien, namun developer harus mengelola migrasi dan type safety secara manual. |
| **P-6** | **Prisma ORM** | 7.0 / 10 | **4.0 / 10** (~150–250 MB RAM) | **HINDARI di Low-Spec VPS**. Prisma menjalankan daemon Rust Engine terpisah yang rakus memori dan menambah query latency. Sering memicu OOM (*Out of Memory*) di VPS 1 GB. |
| **P-7** | **Node.js + Express.js** | 7.0 / 10 | 5.0 / 10 (~90–150 MB RAM) | Arsitektur lama berbasis callback/promise yang lambat di bawah konkurensi tinggi, tidak type-safe secara native. |
| **P-8** | **Next.js (React Server Components)** | 8.5 / 10 | **3.0 / 10** (~350–600 MB RAM) | Bagus untuk SEO, namun **sangat boros resource VPS**. Server Node.js Next.js rakus memori, build-time memicu 100% CPU spike, dan bundle React besar (~150KB+ gzip) memperlambat INP mobile. |
| **P-9** | **TypeORM / MikroORM** | 6.0 / 10 | 3.5 / 10 (~180–300 MB RAM) | Berat, arsitektur OOP warisan dengan refleksi dekorator lambat, rawan memory leak pada long-running process. |
| **P-10** | **NestJS Enterprise Monolith** | 6.0 / 10 | **2.0 / 10** (~250–500 MB RAM) | **HINDARI untuk Startup / Low-Spec VPS**. Terlalu banyak abstraksi Spring-like, dependensi refleksi raksasa, konsumsi RAM idle sangat tinggi bahkan sebelum ada traffic masuk. |

---

### B. Pedoman Penyesuaian Stack Sesuai Kebutuhan Nyata

Saat merancang proyek baru, pilih kombinasi stack dari **Tingkat Prioritas 1–3**:

1. **Skenario Web Publik, Portal Berita, atau Landing Page (SEO Adalah Segalanya)**:
   - **Pilihan Utama**: **Astro** atau **Nuxt 3 (SSG Prerender)** + **Tailwind CSS v4** + **Drizzle ORM** (jika butuh data dinamis).
   - **Hasil**: Skor Lighthouse 100/100, FCP < 0.5s, LCP < 0.8s, disajikan sebagai file statis dengan beban RAM server 0 MB.
2. **Skenario Aplikasi SaaS, Dashboard Merchant, & Sistem Transaksi Tinggi (Hemat VPS & Real-Time UX)**:
   - **Pilihan Utama**: **Bun** + **Elysia / Hono** + **Vue 3 Composition API** + **Drizzle ORM (Zero-FK)** + **SingleFlight SWR Cache**.
   - **Hasil**: Satu VPS $4/bulan (1 vCPU, 1 GB RAM) mampu melayani jutaan transaksi per bulan dengan penggunaan RAM stabil di bawah 150 MB total. Bot crawler tetap terlayani secara instan via bot-prerender middleware.
3. **Aturan Evaluasi Teknologi Baru**:
   - Jika developer ingin mengusulkan pustaka atau framework baru ke dalam proyek, tanyakan 2 filter wajib:
     1. *"Berapa megabyte RAM yang dibutuhkan saat idle dan traffic penuh?"* (Jika >100 MB untuk fitur sepele $\to$ TOLAK).
     2. *"Bagaimana dampaknya terhadap Core Web Vitals (LCP, INP, CLS) dan crawler indexing?"* (Jika memperlambat browser $\to$ TOLAK).

---

### C. Matriks Prioritas Stack Desktop & Android (Efisiensi Resource Client)

Tidak hanya backend dan web yang wajib hemat resource, aplikasi **Desktop dan Android** juga wajib mematuhi anggaran resource yang ketat:

#### 1. Prioritas Stack Desktop (Hemat RAM & Ukuran Installer):
| Peringkat | Teknologi | Konsumsi RAM Idle | Ukuran Binary | Alasan Rekayasa |
| :---: | :--- | :---: | :---: | :--- |
| **D-1** | **Tauri v2 (Rust + Native OS WebView)** | **~30–50 MB** | **< 10 MB** | **Prioritas Utama Desktop**. Memanfaatkan WebView bawaan OS (WebKit di macOS, WebView2 di Windows) dan backend Rust. Start <200ms, tanpa overhead Chromium. |
| **D-2** | **Flutter Desktop (C++ / Skia)** | ~60–80 MB | ~25–40 MB | Sangat konsisten antar platform, render GPU langsung tanpa webview, performa tinggi. |
| **D-9** | **Electron (Node.js + Chromium)** | **350–600 MB+** | **120–200 MB+** | **HINDARI JIKA MEMUNGKINKAN**. Memaketkan browser Chromium penuh dan Node.js untuk aplikasi sederhana adalah pemborosan RAM dan baterai pengguna. |

#### 2. Prioritas Stack Android (Hemat Baterai, Anti-LMK, 60/120 FPS):
| Peringkat | Teknologi | Konsumsi RAM Idle | FPS & Responsivitas | Alasan Rekayasa |
| :---: | :--- | :---: | :---: | :--- |
| **A-1** | **Kotlin + Jetpack Compose** | **~40–60 MB** | **60/120 FPS Flawless** | **Prioritas Utama Android**. UI deklaratif native modern, kontrol memori penuh, bebas overhead bridge, proteksi LMK terbaik di low-end devices. Lihat [Panduan Android UI/UX Craft](./android-ui-ux-craft.md). |
| **A-2** | **Flutter (Dart AOT + Impeller)** | ~65–85 MB | 60/120 FPS | Kompilasi Ahead-of-Time langsung ke mesin ARM, performa rendering konsisten, ekosistem UI matang. |
| **A-4** | **React Native (Hermes Engine)** | ~90–130 MB | 60 FPS (Tergantung JSI bridge) | Cukup baik dengan engine Hermes, namun jejak RAM lebih tinggi dan bundle JS lebih besar. |
| **A-8** | **Capacitor / Cordova WebView Wrapper** | ~140–200 MB+ | Sering Jank / Frame Drop | **HINDARI untuk Core App**. Terasa lambat dan lag di Android murah, gesture tidak responsif, animasi sering tersendat. |

---

## 8. Prosedur Pemilihan Stack: Irit Resource Dulu, Baru Selera

Peringkat di §7 adalah bahan mentah. Keputusan stack yang benar lahir dari **batasan proyek**, bukan dari framework yang sedang ramai. Urutannya selalu: batasan → topologi → runtime → framework → ukur.

### A. Lima Langkah Wajib Sebelum Mengetik Kode

1. **Kumpulkan batasan** (tulis di `docs/progress.md`):
   - Apakah halaman publik harus terindeks mesin pencari? (SEO ya/tidak/sebagian)
   - Apakah mayoritas layar di balik login? (app vs situs publik)
   - Butuh desktop/offline? Butuh mobile native? Butuh realtime?
   - Perkiraan traffic (req/hari, konkurensi puncak) dan anggaran VPS bulanan.
   - Ukuran tim, kemampuan ops, tenggat rilis, dan siapa yang akan merawat 6 bulan lagi.
   - Kewajiban kepatuhan (data residency, audit, PCI) yang mengunci pilihan.
2. **Tentukan topologi** dulu (§9): satu container, FE statis + API, monolith + worker, atau microservice. Topologi yang salah tidak bisa diselamatkan framework.
3. **Pilih runtime** (§8.C): default **Bun**; turun ke Node hanya bila ada dependensi native yang belum kompatibel.
4. **Pilih framework frontend sesuai kebutuhan render** (§8.D): statis/SEO → Astro; Vue dengan SSR/SSG → Nuxt; app login → Vue 3 + Vite.
5. **Validasi dengan anggaran** (§8.B) dan **ukur**. Jangan mengklaim "irit" tanpa angka `docker stats`/`hyperfine`/Lighthouse.

### B. Anggaran Resource Acuan (VPS 1 vCPU / 1 GB)

Angka ini adalah **target awal** untuk satu instance produksi kecil, bukan janji vendor. Ukur ulang pada beban nyata.

| Metrik | Anggaran | Cara mengukur |
| :--- | :--- | :--- |
| RSS idle (seluruh container) | ≤ 120 MB | `docker stats --no-stream` setelah 5 menit idle |
| RSS pada 100 req/s | ≤ 250 MB | `oha`/`k6` 60 detik + `docker stats` |
| Cold start sampai siap | ≤ 300 ms (Bun) / ≤ 500 ms (Node) | `ready_ms` internal atau log `listen` − waktu start proses, **bukan** durasi `docker run` |
| Ukuran image produksi | ≤ 250 MB dengan base alpine; ≤ 100 MB bila binari terkompilasi | `docker image ls` |
| Peak RAM saat build | ≤ 1 GB | `docker build` + `time -v` |
| JS awal (halaman publik) | ≤ 100 KB gzip | `lighthouse` / bundle analyzer |
| JS awal (app login) | ≤ 250 KB gzip | idem |
| TTFB p75 | ≤ 200 ms | akses log / APM |
| LCP p75 / INP p75 / CLS | < 1.2s / < 100ms / 0 | Lighthouse + Web Vitals lapangan |
| RAM server DB terpisah | ≤ 256 MB | `docker stats` / penyedia terkelola |

Jika sebuah pilihan melewati anggaran, ia harus membawa manfaat yang **terukur** (bukan "DX lebih enak") atau ditolak.

### B.2 Endpoint JSON Murni, Tanpa DB (6 Desember 2026)

Angka di tabel ini bukan target lagi—sudah diukur. Perlakukan sebagai pembanding, bukan janji: mesin dan workload berbeda akan menghasilkan angka berbeda. Ini **lantai biaya**, bukan perkiraan aplikasi nyata; versi ber-DB dan ber-render ada di §8.B.3–B.4.

**Setup ukur:**

- Workload identik pada kedua runtime: `GET /api/products` (20 objek JSON, ±1.3 KB) + `GET /healthz`.
- Elysia 1.4 + Bun 1.4.2 vs Fastify 5 + Node 24.21.0; Dockerfile multi-stage, base `-alpine`, hanya dependency produksi.
- Batas container `--cpus=1 --memory=1g --memory-swap=1g` di Docker 29.10.1 (host 6 vCPU, 16 GB RAM), untuk meniru VPS 1 vCPU / 1 GB.
- Beban dengan `oha`: rate 100 rps (`-z 60s -q 100 -c 20`), throughput (`-z 30s -c 50`), RSS disampel `docker stats --no-stream` di tengah beban, idle disampel setelah 300 detik tanpa trafik.

| Metrik | Anggaran | Bun + Elysia | Node + Fastify | Vonis |
| :--- | :--- | :--- | :--- | :--- |
| RSS idle (300 detik) | ≤ 120 MB | **8.8 MiB** | **18.2 MiB** | Lolos keduanya |
| RSS pada 100 rps | ≤ 250 MB | **11.1 MiB** | **38.1 MiB** | Lolos keduanya |
| CPU pada 100 rps | — | 3.0% dari 1 core | 4.7% dari 1 core | Beban ringan |
| TTFB p75 pada 100 rps | ≤ 200 ms | **0.84 ms** | **1.04 ms** | Lolos (loopback) |
| Throughput maksimum | — | **47.0k rps** | **21.8k rps** | Bun ±2.2× |
| Latensi p75 pada throughput maks | — | 1.0 ms | 2.2 ms | Stabil |
| Cold start `ready_ms` (5 run) | ≤ 300 / 500 ms | **9–17 ms** | **106–358 ms** | Bun lolos; Node lewat batas di 2 dari 5 run |
| Image alpine + prod deps | ≤ 250 MB | **183 MB** | **262 MB** | Bun lolos; Node lewat 12 MB |
| Image binari terkompilasi | ≤ 100 MB | **78 MB** (`bun build --compile`) | belum diuji | Lolos, siap 8.8 ms |

**Yang diajarkan pengukuran ini:**

1. **Endpoint JSON murni sangat murah di keduanya.** Selisih RAM 2× (8.8 vs 18.2 MiB) nyata, tapi keduanya jauh di bawah anggaran. Jangan pakai angka ini untuk aplikasi nyata: driver Postgres, ORM, session store, dan render HTML menaikkan RSS ke puluhan MB (terukur di §8.B.3). Ukur ulang aplikasi Anda sendiri.
2. **`docker run` sampai HTTP 200 bukan cold start.** Rerata 5.8 detik dengan simpangan baku 3.9 detik—didominasi daemon/overlay Docker, bukan runtime. Yang sah: `ready_ms` internal dari log, atau selisih waktu proses sampai log `listen`.
3. **Anggaran image 150 MB sebelumnya tidak realistis** dengan base alpine: image produksi Bun 183 MB dan Node 262 MB. Pilihannya: naikkan anggaran ke 250 MB, atau kompilasi (`bun build --compile` → 78 MB, siap dalam 8.8 ms) lalu taruh di base distroless/scratch. Untuk Node, padanannya adalah SEA atau bundling + base ramping.
4. **Node kadang masih di bawah 300 ms, tapi tidak bisa diandalkan.** Dua dari lima start melewati 300 ms (321, 358, 353 ms) pada 1 vCPU; karena itu sel cold start sekarang memisahkan batas Bun (300 ms) dan Node (500 ms).
5. **TTFB loopback bukan angka produksi.** 1 ms di localhost tidak berarti apa-apa setelah TLS, reverse proxy, dan query DB. Tambahkan lapisan itu sebelum menyimpulkan pengalaman pengguna.

**Belum divalidasi, jangan diklaim:** LCP/INP/CLS lapangan (lab Lighthouse ada di §8.B.4 dan itu bukan data lapangan), konkurensi di atas 50 koneksi, endpoint yang menulis data dalam transaksi, dan perilaku saat memori 1 GB benar-benar habis (OOM kill).

### B.3 Aplikasi Ber-DB: Postgres 17 + Drizzle (6 Desember 2026)

§8.B.2 terlalu murah karena tidak menyentuh database. Di sini workload ditambah `GET /api/products` yang benar-benar query lewat Drizzle: `select ... limit 20` dari 500 baris ter-index, pool 10 koneksi.

**Setup ukur:**

- Elysia 1.4 + Bun 1.4.2 vs Fastify 5 + Node 24.21.0; Drizzle 0.44 + driver `postgres.js`.
- Postgres 17-alpine di container terpisah (data 500 baris, `--cpus=1 --memory=512m`), app di `--cpus=1 --memory=1g --memory-swap=1g`.
- `ready_ms` dihitung setelah `select 1` berhasil, jadi sudah termasuk handshake DB—bukan hanya `listen`.
- Beban `oha` sama seperti §8.B.2: 100 rps (`-z 60s -q 100 -c 20`) dan maksimum (`-z 30s -c 50`).

| Metrik | Anggaran | Bun + Elysia + Drizzle | Node + Fastify + Drizzle | Vonis |
| :--- | :--- | :--- | :--- | :--- |
| RSS idle (300 detik) | ≤ 120 MB | **17.1 MiB** | **32.6 MiB** | Lolos keduanya |
| RSS pada 100 rps | ≤ 250 MB | **33.0 MiB** | **69.1 MiB** | Lolos keduanya |
| CPU pada 100 rps | — | 14.7% dari 1 core | 28.0% dari 1 core | Masih lega |
| Latensi p75 / p99 pada 100 rps | TTFB p75 ≤ 200 ms | **3.4 / 5.1 ms** | **3.7 / 8.3 ms** | Lolos (loopback) |
| Throughput maksimum | — | **4.708 rps** | **1.840 rps** | Bun ±2,6× |
| Latensi p75 pada throughput maks | — | 30 ms | 73 ms | Node mulai antre |
| RSS puncak saat throughput maks | ≤ 250 MB | **44.2 MiB** | **76.9 MiB** | Lolos keduanya |
| Cold start `ready_ms` (5 run) | ≤ 300 / 500 ms | **29–82 ms** (median 36) | **91–459 ms** (median 117) | Lolos; Node 1 run 459 ms |
| Image alpine + prod deps | ≤ 250 MB | **159 MB** | **281 MB** | Bun lolos; Node lewat 31 MB |
| RSS Postgres (container terpisah) | ≤ 256 MB | 31.5 MiB idle / **58.8 MiB** saat beban | — | Lolos |
| CPU Postgres saat Bun di 4.7k rps | — | 74% dari 1 core | — | DB ikut jadi batas |

**Yang diajarkan pengukuran ini:**

1. **Driver + ORM menaikkan RSS nyata.** Dibanding endpoint JSON murni: +8 MiB (Bun) / +14 MiB (Node) saat idle, +22 / +31 MiB pada 100 rps. Angka §8.B.2 tetap berguna sebagai lantai, bukan perkiraan aplikasi.
2. **Selisih runtime melebar di beban.** 2,1× RSS dan 2,6× throughput. Node juga mencatat spike latensi 392 ms pada 100 rps—ekor yang tidak muncul di Bun.
3. **Di 100 rps keduanya memakai < 30% satu core.** Anggaran 1 vCPU baru terasa di ±1.8k rps (Node) dan ±4.7k rps (Bun).
4. **4,7k rps adalah batas DB + pool, bukan batas Bun.** Saat Bun melayani 4,7k rps, Postgres sendiri memakai 74% satu core. Menambah koneksi tanpa index dan `limit` hanya memindahkan antrean.
5. **Cold start ber-DB didominasi handshake.** Bun 29–82 ms, Node 91–459 ms. Jangan menjanjikan "< 10 ms" untuk aplikasi yang menyentuh DB.

### B.4 Frontend: Astro Statis vs Vue SPA (6 Desember 2026)

**Setup ukur:** satu halaman landing identik (hero, 6 kartu fitur, 3 paket harga, footer, menu mobile) dibangun dua kali: Astro 5 `output: static` vs Vue 3.5 + Vite 7 SPA. Lighthouse 13.7 CLI, emulasi mobile default (throttle 4× CPU + jaringan lambat), 3 run diambil median, disajikan server lokal tanpa CDN/Brotli.

| Metrik | Anggaran | Astro statis | Vue 3 SPA |
| :--- | :--- | :--- | :--- |
| JS awal (gzip) | ≤ 100 KB | **0 KB** | **27.5 KB** |
| CSS (gzip) | — | 1.2 KB | 1.1 KB |
| HTML (gzip) | — | 1.6 KB | 0.4 KB |
| Total transfer awal | — | **±2.8 KB** | **±29 KB** |
| LCP p75 (lab, mobile) | < 1.2 s | **0.75 s** | **1.30 s** |
| TBT (lab, mobile) | < 100 ms | 66 ms | 48 ms |
| CLS | 0 | **0** | **0** |
| Performance | 98+ | **100** | **100** |
| Accessibility / Best Practices | 100 | 100 / 100 | 100 / 100 |
| SEO | 100 | 92* | 92* |
| Unused JS di muat pertama | — | 0 B | 38.3 KB |

\*SEO 92 pada kedua build karena server benchmark tidak menyediakan `robots.txt`—artefak alat ukur, bukan perbedaan stack.

**Yang diajarkan pengukuran ini:**

1. **Skor Performance tidak membedakan keduanya** (100 vs 100) karena LCP 1.3 s masih di bawah ambang 2.5 s. Yang membedakan LCP (0.75 vs 1.30 s) dan byte (±2.8 vs ±29 KB). Jangan pakai skor sebagai satu-satunya gerbang.
2. **27.5 KB gzip masih jauh di bawah anggaran 100 KB**, jadi ukuran bundle bukan masalah di sini. Masalah SPA adalah HTML kosong: LCP menunggu JS dieksekusi. Untuk halaman publik, 0 KB JS mengalahkan bundle yang "masih kecil".
3. **38.3 KB dari bundle Vue tidak terpakai di muat pertama.** Bundle dibayar penuh meski fiturnya belum dipakai.
4. **Anggaran "JS awal ≤ 100 KB gzip" adalah batas atas, bukan target.** Halaman pemasaran yang butuh framework hanya untuk merender teks sudah kalah sebelum diukur.
5. **TBT lebih rendah di Vue (48 vs 66 ms) dan itu derau run-to-run** (rentang Astro 3.6–77.4 ms). Jangan menyimpulkan dari selisih < 20 ms.

### C. Hirarki Runtime & Bahasa Backend

| Pilihan | Kapan menang | Biaya yang jujur |
| :--- | :--- | :--- |
| **Bun + Elysia/Hono** | **Default semua proyek web/API**. Startup instan, TS native, TTFB rendah, RAM idle kecil. | Ekosistem lebih muda; sebagian library Node perlu diuji. |
| **Node.js LTS + Fastify/Hono** | Ada dependensi native yang belum jalan di Bun, atau tim sudah sangat paham Node. | RSS ±2× Bun, startup lebih lambat. |
| **Rust (Axum/Actix)** | Hot path CPU-bound: pemrosesan gambar/PDF, kriptografi berat, gateway throughput sangat tinggi, atau batas memori ekstrem. | Biaya pengembangan & compile jauh lebih tinggi; binari besar; iterasi lambat. **Bukan default CRUD.** |
| **Go** | Tim sudah Go, butuh binari tunggal + konkurensi mudah, deploy sederhana. | RSS rendah, tetapi ekosistem tipe/ORM lebih kaku dan CRUD butuh lebih banyak kode; bukan pilihan untuk tim JS. |
| **Python/JVM/.NET** | Wajib karena integrasi perusahaan, ML, atau tim yang ada. | RSS & waktu start tertinggi di kelas ini; jalankan sebagai service terpisah, bukan default. |

Aturan: **Rust masuk hanya untuk service yang memang butuh**, dipanggil lewat HTTP/queue dari monolith Bun—bukan menulis ulang seluruh aplikasi CRUD di Rust.

### D. Frontend: Pilih Berdasarkan Kebutuhan Render, Bukan Rasa

| Kebutuhan | Pilihan | Catatan resource & SEO |
| :--- | :--- | :--- |
| Halaman publik, blog, company profile, katalog yang harus terindeks | **Astro** (static/SSG + island) | HTML jadi, JS awal mendekati 0; Lighthouse mudah 100. |
| Situs publik + butuh data dinamis/SSR per request | **Nuxt 3 (SSR/ISR) / Astro SSR** | Ada proses server; pantau RAM & cache. |
| SaaS/dashboard di balik login | **Vue 3 + Vite (SPA)** | SEO tidak relevan; JS 150–250 KB gzip masih wajar. |
| Publik + app dalam satu produk | **Astro untuk halaman publik + Vue SPA di rute app** | Dua entry, satu repo; jangan memaksa satu mode untuk semua rute. |
| Mobile native | **Kotlin + Compose** (Android) / **SwiftUI** (iOS) | Lihat [Android UI/UX Craft](./android-ui-ux-craft.md). |
| Desktop | **Tauri v2** bila butuh akses OS; web/PWA bila cukup | Tauri memakai WebView OS; Electron hanya bila butuh konsistensi Chromium mutlak. |

Larangan: memakai SPA untuk halaman yang harus ranking tanpa prerender/SSR; memakai SSR berat untuk dashboard internal yang tidak diindeks.

### E. SEO: Yang Benar-Benar Mempengaruhi Peringkat

| Faktor | Stack yang mendukung | Stack yang berisiko |
| :--- | :--- | :--- |
| HTML awal berisi konten | Astro, Nuxt SSR/SSG, Hono/Elysia SSR | SPA tanpa prerender |
| Meta & OG terbaca crawler sosial | SSR/SSG + `head` server-side | Meta di-inject JS (OG tidak dieksekusi banyak crawler) |
| TTFB & LCP | Edge/CDN statis, Bun, cache SWR | Proses SSR berat, N+1 query, Node besar |
| Struktur & canonical | Rute server-rendered, sitemap statis | Hash routing, konten hanya di modal |
| INP | JS awal kecil, island hydration | Bundle React/Next besar di perangkat murah |

Catatan jujur: Google dapat merender JS, tetapi masuk **antrean render** dan tidak menjamin cepat; Bing dan crawler lain kurang konsisten. Untuk halaman yang nilainya berasal dari pencarian/berbagi, **sajikan HTML**. Untuk aplikasi di balik login, SEO bukan faktor penentu—jangan mengorbankan kesederhanaan demi SSR yang tidak dipakai.

### F. Biaya API & Batas Resource Runtime

Resource murah di VPS bukan izin membuang CPU, memori, atau tagihan API:

- **Upload & payload**: batasi ukuran file/body, tipe MIME, jumlah item per request, dan baris export; tolak sebelum parsing/transformasi mahal.
- **API berbayar**: dilarang memanggil per item di dalam loop tanpa batching; wajib cache/dedupe, concurrency cap, timeout, retry budget, dan circuit breaker.
- **Query & analitik**: agregasi di SQL/job terjadwal; jangan menarik ribuan baris ke aplikasi untuk dihitung. Periksa `EXPLAIN` untuk query panas.
- **Memori**: streaming file besar, pagination, dan batas konkurensi—jangan memuat seluruh dataset ke RAM.
- **Observability biaya**: catat jumlah panggilan/kuota per provider, alert anggaran, dan rate limit endpoint publik yang mahal.

Detail perilaku & keputusan: [Senior Engineer Operating Model](./engineering-judgment.md) §10.

---

## 9. Topologi: Satu Container, FE/BE Dipisah, atau Microservice?

### A. Default: Modular Monolith, Satu Container

Untuk hampir semua proyek baru di profil ini (tim 1–5 orang, VPS kecil, SaaS/commerce), default-nya adalah:

```text
[1 container Bun/Elysia]
  ├─ /api/*        modul domain (auth, orders, billing)
  ├─ /assets/*     hasil build frontend (statis)
  ├─ SSR/prerender halaman publik (bila ada)
  └─ /healthz /readyz
        │
        └─ DB terkelola / container DB terpisah
```

Satu container bukan berarti satu file. Batas modul tetap ditegakkan lewat [Codebase Structure & Modularity Law](./codebase-structure-modularity.md), dan job berat tetap keluar ke worker/queue.

### B. Empat Topologi dan Sinyal Perpindahannya

| Topologi | Cocok untuk | Kelebihan | Biaya nyata | Pindah bila… |
| :--- | :--- | :--- | :--- | :--- |
| **Monolith 1 container** | 0–1 juta request/hari, tim kecil, satu domain bisnis | Deploy 1 artefak, debug mudah, RAM paling rendah | Skala vertikal saja; satu bug bisa menjatuhkan semua | Butuh skala/keamanan yang berbeda per bagian |
| **FE statis (CDN) + API container** | Situs publik SEO + app; traffic baca besar | FE gratis di CDN, API ringan, deploy independen | Dua pipeline, CORS/kontrak API harus dijaga | FE & BE dirilis berbeda tim/irama |
| **Monolith + worker container** | Ada email, impor, PDF, webhook, cron | Request path tetap cepat; job bisa di-retry | Butuh queue + observability job | Job > 10 detik atau butuh isolasi CPU |
| **Microservices** | Organisasi > ~20 engineer, domain dengan skala/regulasi berbeda | Skala & ownership independen, isolasi kegagalan | Network hop, tracing, versioning kontrak, on-call, biaya infra 3–10× | **Hampir tidak pernah** untuk proyek baru kecil |
| **Serverless/edge** | Traffic spiky, tugas event, endpoint ringan | Nol biaya saat idle | Cold start, batas runtime, vendor lock-in, debugging sulit | Beban idle sangat rendah & tim siap |

### C. Pohon Keputusan

```text
Apakah ada halaman publik yang harus terindeks?
├─ ya, dan mayoritas konten → FE statis/SSG (CDN) + API tipis
├─ ya, sebagian kecil (marketing) → 1 container (API + aset) atau Astro terpisah
└─ tidak (semua di balik login) → SPA + API

Apakah ada pekerjaan > 10 detik / berat CPU?
├─ ya → tambah worker + queue (outbox, idempotent)
└─ tidak → tetap 1 container

Apakah bagian sistem perlu skala/regulasi berbeda secara nyata?
├─ ya, dan tim punya kapasitas ops → pecah SATU service itu saja
└─ tidak → tetap modular monolith
```

**Microservice bukan hadiah untuk arsitektur yang "rapi".** Ia adalah biaya operasional yang harus dibayar setiap hari. Pecah hanya jika ada alasan yang bisa diukur: kebutuhan CPU/RAM berbeda drastis, isolasi data sensitif, atau tim yang benar-benar terpisah.

### D. Batas yang Tetap Wajib Walau Satu Container

- Modul domain dengan arah dependensi satu arah; tidak ada import melingkar.
- Query DB hanya dari layer server; frontend tidak pernah menyentuh DB.
- Job berat, email, dan webhook keluar lewat queue—bukan `await` di request handler.
- DB sebagai layanan terpisah (kecuali SQLite untuk aplikasi kecil dengan backup teruji).
- `healthz`/`readyz`, graceful shutdown, migrasi dengan lock ([Deployment & CI/CD](./deployment-cicd.md)).
- Satu image immutable, konfigurasi lewat env manifest ([Env Sync](./env-config-sync.md)).

### E. Checklist Sebelum Memecah Service

- [ ] Ada metrik yang menunjukkan satu bagian butuh resource/scale berbeda.
- [ ] Ada kontrak API/event berversi dan idempoten.
- [ ] Ada tracing `requestId` lintas service dan dashboard kegagalan.
- [ ] Ada strategi data: DB terpisah atau skema terisolasi, tanpa join lintas service.
- [ ] Ada on-call/runbook untuk setiap service baru.
- [ ] Biaya infra tambahan sudah dihitung dan diterima.

Jika satu pun belum ada, tetaplah monolith modular.

---

## 10. Kecocokan Stack per Jenis Produk

| Jenis produk | Frontend | Backend | Data | Catatan pemilihan |
| :--- | :--- | :--- | :--- | :--- |
| **Landing/company profile** | Astro statis | Tidak perlu API (form → email/webhook) | — | SEO maksimal, biaya ~0; jangan bawa framework app. |
| **Blog/portal berita** | Astro/Nuxt SSG | API baca ringan | Postgres/SQLite | Konten HTML, sitemap, cache CDN. |
| **Toko online/katalog (SEO)** | Astro/Nuxt SSR untuk katalog + Vue SPA untuk checkout | Bun + Elysia | Postgres + Drizzle | Katalog harus HTML; keranjang boleh SPA. |
| **SaaS dashboard** | Vue 3 + Vite SPA | Bun + Elysia monolith | Postgres + Drizzle | SEO tidak relevan; fokus INP & RAM. |
| **Produk dengan marketing + app** | Astro (publik) + Vue (app) | Satu API | Satu DB | Pisahkan entry, bukan dua codebase acak. |
| **API/webhook saja** | — | Bun + Elysia/Hono; Rust hanya untuk hot path | Postgres + queue | Kontrak OpenAPI, idempotency, observability. |
| **Realtime/kolaborasi** | Vue + WebSocket/SSE | Bun (WebSocket native) | Postgres + Redis (opsional) | Uji koneksi lambat & reconnect. |
| **Desktop offline** | Tauri v2 (UI web) | Logika lokal Rust/TS | SQLite lokal + sync | Hanya bila benar-benar butuh akses filesystem/OS. |
| **Aplikasi Android** | Kotlin + Compose | API Bun | Postgres | Anggaran RAM < 80 MB ([Android Craft](./android-ui-ux-craft.md)). |
| **Internal tool** | Vue SPA | Bun + Elysia | Postgres/SQLite | Prioritaskan waktu rilis; jangan SSR. |

---

## 11. Menyampaikan Pertimbangan ke User

Permintaan "pilih stack" adalah keputusan arsitektural yang mahal dibalik. Tugas agen bukan memilih diam-diam lalu berharap user setuju, dan bukan pula melempar sepuluh opsi tanpa rekomendasi.

### A. Kapan Memutuskan Sendiri vs Menyodorkan Pilihan

| Situasi | Perilaku benar |
| :--- | :--- |
| Repo sudah punya stack jelas | **Ikuti.** Jangan menawarkan migrasi kecuali diminta. |
| Proyek baru, batasan jelas (mis. "landing page SEO") | **Putuskan** pilihan paling irit yang memenuhi batasan, sebut alasannya. |
| Proyek baru, batasan saling bertentangan / berdampak besar (native vs web, biaya infra, tim) | **Sodorkan 2–3 opsi** dengan tradeoff dan rekomendasi default. |
| Keputusan ireversibel (migrasi DB, ganti bahasa backend, rilis mobile) | **Tanya dulu** sebelum eksekusi. |
| User menyebut teknologi tertentu | **Hormati**, tetapi sebut satu risiko nyata bila ada (tanpa mendebat selera). |

### B. Format Rekomendasi (maksimal 3 opsi)

Setiap opsi wajib memuat enam baris ini—tanpa tabel benchmark palsu:

1. **Cocok bila** — satu kalimat batasan yang dipenuhi.
2. **Perkiraan resource** — RAM idle/container, ukuran image, JS awal (kasar, sebut "perkiraan").
3. **SEO** — HTML awal? butuh SSR? tidak relevan?
4. **Waktu & risiko rilis** — lebih cepat/lambat, dependensi matang atau muda.
5. **Biaya operasional** — VPS/DB/CDN kasar per bulan, siapa yang merawat.
6. **Alasan tidak memilih** — kenapa opsi lain kalah untuk kasus ini.

Lalu tutup dengan **satu rekomendasi default** dan **satu pertanyaan** hanya jika ada keputusan yang benar-benar di tangan user (anggaran, target platform, tenggat).

### C. Template Jawaban Singkat

```text
Rekomendasi: Bun + Elysia + Vue 3 (SPA) + Postgres/Drizzle, satu container.
Alasan: mayoritas layar di balik login (SEO tidak relevan), traffic awal < 50k/hari,
tim kecil. Perkiraan: RSS idle 20–40 MB tanpa DB / 40–80 MB dengan DB, image ≤ 250 MB alpine (≤ 100 MB bila binari dikompilasi), JS awal ~28 KB gzip untuk SPA.
Alternatif: Astro + API tipis bila nanti perlu halaman publik terindeks;
Rust hanya jika ada pemrosesan CPU berat—bukan untuk CRUD.
Risiko: database tetap layanan terpisah; worker perlu ditambah saat ada job > 10 detik.
```

### D. Larangan

| Larangan | Akibat |
| :--- | :--- |
| Menyebut "X lebih cepat 10×" tanpa sumber/pengukuran | Klaim palsu, keputusan salah |
| Menawarkan 6+ opsi tanpa rekomendasi | User lumpuh memilih |
| Memilih microservice untuk proyek 1 orang | Biaya ops tanpa manfaat |
| Memaksakan Rust/Next.js ke VPS 1 GB tanpa peringatan | OOM di produksi |
| Menyarankan migrasi stack pada repo yang sudah jalan | Scope creep & risiko regresi |
| Menyamakan "populer" dengan "cocok" | Stack hype, bukan stack kebutuhan |

---

## 12. Checklist Keputusan Stack

- [ ] Batasan proyek tertulis: SEO publik ya/tidak/sebagian, login-walled, desktop/mobile, traffic, anggaran, tim, tenggat.
- [ ] Topologi dipilih eksplisit (1 container / FE statis + API / + worker / microservice) dengan alasan.
- [ ] Runtime default Bun; penyimpangan punya alasan teknis (kompatibilitas, CPU-bound).
- [ ] Frontend dipilih berdasarkan kebutuhan render, bukan selera.
- [ ] Halaman yang harus terindeks disajikan sebagai HTML (SSG/SSR), bukan SPA tanpa prerender.
- [ ] Anggaran resource (§8.B) disepakati dan diukur setelah implementasi.
- [ ] Tidak ada microservice tanpa metrik, kontrak, tracing, dan runbook.
- [ ] Job > 10 detik keluar dari request path ke worker/queue.
- [ ] Rekomendasi ke user memuat 6 baris tradeoff + satu default + satu pertanyaan (bila perlu).
- [ ] Klaim performa disertai angka pengukuran, bukan perkiraan yang dipresentasikan sebagai fakta.
