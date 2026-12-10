# Rasyiqi Deployment & CI/CD Specification

Deploy harus **membosankan dan bisa diulang**. Setiap rilis berasal dari commit yang lolos gerbang mutu, dibangun sekali, dan dipromosikan—bukan dibangun ulang per environment. Dokumen ini melengkapi [Tech Stack & Tooling](./stack-tooling.md) dan [Performance, SEO & Lighthouse](./performance-lighthouse-seo.md).

---

## 1. Environment & Konfigurasi

| Environment | Tujuan | Data | URL |
| :--- | :--- | :--- | :--- |
| Local | Development | Seed/fiktif | `localhost` |
| Preview | Review per PR | DB branch / schema terpisah | `pr-123.preview.domain` |
| Production | Pengguna nyata | Asli, backup | `domain` |

Aturan:
- **12-factor**: konfigurasi lewat environment, bukan hardcode. Satu image/artifact untuk semua environment.
- `.env` tidak pernah masuk repo; `.env.example` mendokumentasikan variabel tanpa nilai rahasia.
- Validasi env saat boot: jika variabel wajib hilang, **gagal cepat** dengan pesan jelas. Default in-code hanya untuk nilai non-rahasia yang aman (port, URL lokal)—lihat [Env Single-Source](./env-config-sync.md); jangan pernah memberi default diam-diam pada secret atau kredensial.
- Secrets di secret manager platform (bukan di build log, bukan di `NEXT_PUBLIC_*`/`VITE_*` yang ter-bundle ke client).

---

## 2. Build Reproducible

```bash
bun install --frozen-lockfile
bun run locales:build
bun run typecheck
bun run lint
bun test
bun run build
```

Aturan:
- `--frozen-lockfile` wajib di CI; lockfile di-commit.
- **CI/build provider mengikuti yang dimiliki user**: default **GitHub Actions** bila repo di GitHub; kalau user memakai GitLab CI / Buildkite / layanan CI lain, gunakan itu (jangan memaksa provider yang tidak dimiliki). Pastikan pipeline menjalankan gate yang sama.
- Build **sekali** di CI, hasilkan **image container/OCI yang sudah dibangun** (atau artifact immutable setara) lalu push ke registry dengan tag versi + digest. Promosikan artifact/image yang sama ke staging → production.
- Jangan menambahkan langkah build berbeda di production.
- Catat versi commit (`GIT_SHA`), waktu build, dan versi dependency di artifact/image label.
- **Commit per checkpoint (alur kerja Git)**: selesaikan satu tahap/masalah → jalankan gate yang relevan → review `git diff --stat` → commit kecil yang terisolasi. Jangan menumpuk beberapa tahap/bugfix tidak terkait dalam satu commit; setiap commit harus bisa dipahami dan di-revert sendiri. Jika gate gagal karena environment/blocker, catat blocker dan jangan klaim checkpoint selesai.

---

## 3. Pipeline CI (contoh GitHub Actions)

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

Aturan pipeline:
- Gagal di langkah termurah lebih dulu (typecheck → lint → unit → build → e2e).
- Cache dependency dan build output; jangan cache `node_modules` yang terikat OS secara sembarangan.
- Pipeline PR wajib hijau sebelum merge; branch protection aktif.
- Preview deploy dibuat per PR dan dihapus otomatis saat PR ditutup.

---

## 4. Migrasi Database

Migrasi adalah bagian paling berisiko dari deploy. Perlakukan sebagai operasi terpisah.

### Pola Expand → Migrate → Contract (zero-downtime)

1. **Expand**: tambah kolom/tabel baru yang kompatibel dengan kode lama (nullable/default), deploy kode yang menulis ke keduanya.
2. **Migrate**: backfill data di background job, verifikasi jumlah.
3. **Contract**: setelah kode lama hilang, hapus kolom/tabel lama di rilis berikutnya.

Aturan:
- **Forward-only**; jangan edit migrasi yang sudah jalan di production.
- Migrasi harus **idempoten** bila dijalankan ulang oleh job yang crash.
- `DROP`/`ALTER TYPE` destruktif tidak boleh satu rilis dengan kode yang masih memakainya.
- Jalankan migrasi dengan **advisory lock** agar dua instance tidak berebut.
- Backup/snapshot sebelum migrasi destruktif; uji restore, bukan hanya membuat backup.
- Migrasi besar (backfill jutaan baris) dipecah batch + jeda; jangan mengunci tabel lama.

---

## 5. Rilis & Zero Downtime

- Health check: `GET /healthz` (liveness, tanpa DB) dan `GET /readyz` (readiness, cek DB/cache).
- **Graceful shutdown**: tangkap `SIGTERM`, berhenti menerima koneksi baru, selesaikan request berjalan (drain), tutup pool, baru keluar. Timeout drain eksplisit (mis. 25s).
- Deploy bergilir (rolling) atau blue/green; jangan mematikan semua instance sekaligus.
- Pastikan kode **kompatibel dengan dua versi skema** selama window rilis.
- Worker/queue juga harus drain dan berhenti mengambil job baru saat shutdown.
- **Deploy ke server/VPS: utamakan image yang sudah dibangun (prebuilt image).** Server/VPS hanya `pull` image by digest/tag dari registry lalu menjalankannya (Compose/systemd/k8s sesuai setup). **Jangan** build di server production, jangan `git pull` + build di VPS, dan jangan edit kode langsung di server—itu bikin rilis tak reproducible dan rawan drift. Build terjadi di CI; server hanya runtime + config/env + volume data.

### Feature flag untuk perubahan berisiko

- Gunakan flag untuk fitur baru yang mengubah alur uang, izin, notifikasi, atau schema; jangan untuk menutupi kode setengah jadi.
- Flag dievaluasi **di server**, punya default aman (`off`), dan bisa dimatikan tanpa deploy ulang (kill switch).
- Satu flag = satu pemilik + tanggal kedaluwarsa. Setelah 100% rilis dan stabil, hapus flag dan jalur lama — jangan jadi config permanen.
- Uji kedua jalur (on/off) di CI atau staging; pastikan flag off tidak merusak data yang sudah ditulis jalur on.
- Perubahan schema tetap lewat expand→migrate→contract; flag tidak menggantikan migrasi yang aman.

---

## 6. Rollback

- Rollback kode = deploy artifact/image sebelumnya (immutable tag/digest). Wajib diuji, bukan diasumsikan.
- **Rollback di VPS = pindah ke image digest/tag sebelumnya** (pull + restart), bukan rebuild kode lama.
- Rollback database **tidak otomatis**: migrasi destruktif tidak bisa dibatalkan dengan aman. Siapkan migrasi balik (down) atau restore dari snapshot dengan prosedur jelas.
- Siapkan runbook: siapa memutuskan rollback, perintahnya, dan cara verifikasi setelahnya.
- Jika ragu, rollback kode dulu; perbaiki data dengan job terpisah.

---

## 7. Secret & Akses

- Least privilege: CI hanya punya akses yang dibutuhkan; production credential tidak tersedia di PR dari fork.
- Rotasi secret berkala dan saat ada indikasi bocor.
- Jangan mencetak secret ke log; mask di CI.
- Akses production via SSO + audit; tidak ada SSH password bersama.
- Pisahkan kredensial baca/tulis DB; aplikasi tidak memakai superuser.
- **Nilai env yang dibutuhkan CI/CD/production wajib disimpan di GitHub (fitur Secrets/Variables)**: rahasia (`secret: true` di manifest) masuk **GitHub Actions Secrets** (utamakan *Environment secrets* per environment: `production`/`staging`/`preview`); nilai non-rahasia yang memang dibutuhkan workflow boleh pakai **GitHub Actions Variables**. Jangan commit nilai rahasia ke repo, issue, atau log. Nama key harus sama dengan kontrak `config/env.manifest.json`; saat key env berubah, perbarui manifest + `.env.example` + GitHub Secrets/Variables di perubahan/rilis yang sama.

---

## 8. Post-Deploy Verification

Setelah deploy, jalankan smoke test otomatis:

1. `/healthz` dan `/readyz` → 200.
2. Halaman kritis (beranda, login, checkout) → 200 dan elemen kunci ada.
3. Login test → sesi terbentuk.
4. Satu transaksi sandbox / webhook test → state benar.
5. Cek error rate & latency 5–10 menit pertama; siap rollback bila melewati ambang.

---

## 9. Living Documentation (Single-PR Sync)

Dokumentasi yang diperbarui "nanti" hampir pasti tidak pernah diperbarui. Setiap perubahan kontrak wajib menyertakan dokumentasinya di PR yang sama.

| Perubahan | Wajib ikut di PR yang sama |
| :--- | :--- |
| Endpoint/route, request/response, status code | OpenAPI/Swagger (atau kontrak tipe bersama) + contoh request/error |
| Skema database, index, migrasi | Catatan migrasi, rencana backfill, dan runbook rollback |
| Env variable baru/rename/hapus | `config/env.manifest.json` → `.env.example` → dokumentasi operator ([Env Sync](./env-config-sync.md)) |
| Perubahan perilaku/aturan bisnis | `docs/progress.md`/ADR keputusan + catatan perubahan |
| Fitur berisiko | Feature flag, default, pemilik, dan tanggal penghapusan |

Aturan:

- **Satu PR, satu kebenaran**: kode + kontrak + docs + test dalam satu perubahan; dilarang menutup PR dengan TODO dokumentasi.
- **Generate bila bisa**: OpenAPI dari schema, `.env.example` dari manifest. Dokumen manual hanya untuk keputusan dan alasan, bukan daftar field yang bisa digenerate.
- **Changelog untuk pengguna/operator**: format ringkas (Added/Changed/Fixed/Deprecated/Removed/Security) dan sebut breaking change + langkah migrasi.
- **Docs ikut di-review**: dokumentasi yang bertentangan dengan kode adalah bug; tandai PR sebagai belum selesai bila kontrak berubah tanpa docs.
- **CI menjaga drift**: `env:check` wajib; bila ada diff schema/route, jalankan pemeriksaan OpenAPI atau minimal minta file docs berubah.
- **Hapus docs usang**: route/flag/field yang dihapus harus hilang dari dokumentasi di PR yang sama.

---

## 10. GitHub Release (Catatan Rilis Lengkap)

Saat merilis ke GitHub (tag/release), catatan rilis wajib lengkap dan bisa diaudit.

- **Tag dari commit yang lolos gate**: rilis hanya dari `main`/commit hijau CI; tag versi mengikuti semver (`vX.Y.Z`) dan menunjuk artifact/commit yang sama.
- **Changelog otomatis dari commit, lalu dilengkapi**: generate catatan rilis otomatis dari riwayat commit (mis. GitHub *Generate release notes* / `gh release create vX.Y.Z --generate-notes`), lalu pastikan hasilnya lengkap. Ini sebabnya commit wajib Conventional Commits dan per checkpoint (lihat [Engineering Judgment](./engineering-judgment.md) §3).
- **Isi minimum catatan rilis**: ringkasan, perubahan (Added/Changed/Fixed/Deprecated/Removed/Security), breaking change + langkah migrasi/rollback, migrasi DB/env yang perlu dilakukan, cara verifikasi/smoke test, dan known issues bila ada.
- **Env/secrets saat rilis**: pastikan semua key wajib di `config/env.manifest.json` sudah ada sebagai GitHub Actions Secrets/Variables untuk environment target sebelum deploy; jangan menaruh nilai rahasia di release notes/changelog.
- **Bersihkan sampah sebelum rilis**: tidak ada file kode eksperimen/backup/temp/aset mati yang ikut rilis; dead code dihapus (riwayat tetap di Git).
- **Artefak & bukti**: sertakan versi/`GIT_SHA`, link PR/commit penting, dan hasil gate (typecheck/test/build/migrasi) yang relevan.

## 11. Checklist

- [ ] Build reproducible dengan `--frozen-lockfile`, artifact immutable ber-digest.
- [ ] CI/build pakai provider yang dimiliki user (default GitHub Actions); gate sama.
- [ ] Image/OCI container dibangun sekali di CI dan dipush ke registry (tag + digest); bukan build per environment.
- [ ] Env tervalidasi saat boot; gagal cepat jika wajib hilang.
- [ ] CI: typecheck, lint, unit, migrasi, build, e2e — semua hijau sebelum merge.
- [ ] `bun run env:check` lulus dan semua key manifest tersedia di environment target.
- [ ] Preview per PR + DB terpisah, dihapus otomatis.
- [ ] Migrasi forward-only, expand→migrate→contract, advisory lock, backup teruji.
- [ ] Fitur berisiko di balik feature flag server-side dengan default aman, pemilik, dan tanggal penghapusan.
- [ ] Health/readiness endpoint ada; graceful shutdown + drain.
- [ ] Deploy server/VPS pakai prebuilt image (pull+run), bukan build/git-pull di server.
- [ ] Rollback kode teruji via image digest/tag sebelumnya; rencana rollback DB/restore jelas.
- [ ] Secret di secret manager/GitHub Actions Secrets, least privilege, tidak masuk client bundle/log.
- [ ] Smoke test + pemantauan pasca-deploy aktif.
- [ ] Runbook insiden & rollback tersedia dan diketahui tim.
- [ ] Endpoint/skema/env yang berubah punya pembaruan OpenAPI, contoh, manifest, dan changelog di PR yang sama.
- [ ] Tidak ada dokumentasi yang menyebut route/flag/field yang sudah dihapus.
- [ ] File kode sampah/eksperimen/backup mati sudah dihapus sebelum rilis.
- [ ] Rilis GitHub punya catatan lengkap + changelog auto-generate dari commit (dan sudah diverifikasi/dilengkapi).
