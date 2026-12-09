# Zero-Bug Engineering Lifecycle (0 to Production Playbook)

Dokumen ini menangkap pola kesalahan berulang dari 7 putaran audit produksi agar pengerjaan proyek baru dari baris pertama **langsung minim bug**, tidak menunggu audit berjilid-jilid di akhir proyek.

---

## Mengapa Bug Berulang Terjadi?

Secara historis, mayoritas bug produksi bukan disebabkan salah ketik kecil, melainkan tujuh pola struktural ini:
1. **Mutasi Non-Atomik & Check-Then-Act Race**: Membaca counter/status dulu lalu `INSERT`/`UPDATE` terpisah menyebabkan double check-in, kupon jebol `max_uses`, kuota unggah terlampaui, dan tiket/saldo dobel saat dua request datang bersamaan.
2. **SSRF Bypass & Header Proxy Palsu**: Memvalidasi URL sekali lalu memanggil `fetch()` polos masih bisa dibobol lewat HTTP `302` redirect ke `127.0.0.1` / `169.254.169.254`. Mempercayai `X-Forwarded-For` tanpa mengecek IP socket membuat limiter & pelacakan iklan bisa dipalsukan.
3. **Frontend Retry, Auth Storm & Sanitizer Bypass**: Melakukan retry otomatis pada `POST`, menjalankan refresh token terpisah di banyak view (race logout), atau memeriksa CSS/HTML sebelum menormalisasi Unicode escape (`\6a\61\76\61...`).
4. **Celah Re-Verifikasi Entitlemen & Aksi Mutasi**: Membatasi drip content atau akses VIP/kadaluarsa hanya di endpoint `GET` tetapi lupa mengecek ulang di endpoint `POST`/`PATCH` (`updateProgress`).
5. **Global Unique vs Multi-Tenant Composite Unique**: Memasang `.unique()` global pada kolom kode promo/slug di tabel multi-tenant menyebabkan tenant A memblokir tenant B memakai kode yang sama.
6. **Payment Webhook & Zona Waktu Eksternal**: Membandingkan `string.length` pada UTF-8 `timingSafeEqual`, memakai `.includes()` untuk verifikasi kredensial, mengabaikan validasi mata uang (`currency`) di webhook `PAID`, atau mengirim expiry bank/VA tanpa offset zona waktu eksplisit (`+07:00`).
7. **Config Drift & Tes yang Memodifikasi Readonly Getter**: Dua properti env flag (misal `config.payment.sandbox` dan `config.payment.doku.sandbox`) berjalan sendiri-sendiri dengan urutan fallback berbeda, atau test memutasi getter alih-alih `process.env`.

---

## Alur Kerja 5 Tahap (0 Sampai Selesai Minim Bug)

### Stage 0: Scaffold, Kontrak & Konfigurasi Tunggal
Sebelum menulis route atau komponen UI:
1. **Jalankan Scaffolder**: Mulai dari `./scripts/init-project.sh` agar primitif `safeOutboundUrl.ts`, `verifyWebhookHmac.ts`, `sanitize.ts`, `apiClient.ts`, dan `inMemoryCache.ts` langsung tersedia sejak jam ke-0.
2. **Satu Resolver Env per Integrasi**: Jika ada dua tempat membaca mode sandbox/kredensial (`payment.sandbox` dan `payment.provider.sandbox`), panggil satu fungsi resolver tunggal (`resolveProviderSandbox()`). Dokumentasikan preseden env secara jelas dan pakai helper `parseStrictBool()` (jangan pernah pakai `Boolean('false')`).
2b. **Env dari Manifest, Bukan dari Example**: `config/env.manifest.json` adalah kontrak; `.env.example` dibangkitkan dari sana. Setiap key baru: ubah manifest → `bun run env:fix` → isi nilai di semua environment → `bun run env:check`. Dilarang hanya memperbarui `.env.example` atau membiarkan key mati (lihat [Env Single-Source & Sync Law](./env-config-sync.md)).
3. **Skema Multi-Tenant Tanpa Global Lock Trap**:
   - Kolom kode milik pengguna/tenant wajib memakai **composite unique index** `(UPPER(code), COALESCE(user_id, '__platform__'))`, bukan `.unique()` global.
   - Setiap query paginasi/ekspor/streaming (`LIMIT/OFFSET` atau cursor) wajib menyertakan tie-breaker deterministik terakhir seperti `asc(table.id)`.

### Stage 1: Backend Vertical Slice (Konkurensi & Otorisasi Bawaan)
Setiap kali menambah fitur/modul backend baru:
1. **Setiap Mutasi Terbatas Harus Atomik**:
   - Counter/kuota/kupon: `UPDATE ... SET used = used + 1 WHERE id = $1 AND (max_uses IS NULL OR used < max_uses) RETURNING *`.
   - Status sekali pakai (check-in tiket, klaim voucher): `UPDATE ... SET status = 'USED' WHERE id = $1 AND status IN ('ACTIVE', 'VALID') RETURNING *`.
   - Mutasi majemuk: `db.transaction` + `.for('update')`, atau `SELECT pg_advisory_xact_lock(hashtext($lockKey))` untuk operasi upsert/kuota/event-subscriber asinkron agar eksekusi ulang event tidak menerbitkan item ganda.
2. **Re-Verifikasi Dinamis di GET maupun POST**:
   - Akses VIP/langganan berbatas waktu wajib mengecek `status = 'ACTIVE' AND end_at > NOW()` secara langsung ke sumber kebenaran saat baca DAN tulis.
   - Aturan jadwal (`unlock_after_days`, batas jam tutup, kepemilikan tenant) wajib divalidasi ulang di handler mutasi (`updateProgress`, `bookSession`, `checkIn`), bukan cuma disembunyikan di UI/`GET`.
3. **Storage & Batch Eksternal**: Operasi list/hapus objek S3/R2 harus melakukan loop paginasi (`NextContinuationToken`) dengan batas maksimal halaman aman (misal 50 halaman) agar tidak berhenti di 1.000 item pertama.

### Stage 2: Security, Payment & Integrasi Eksternal
1. **Outbound HTTP Wajib Pakai [`safeOutboundFetch`](../assets/safeOutboundUrl.ts)**:
   - Dilarang memanggil `fetch(url)` langsung setelah `isSafeOutboundUrl(url)` karena redirect 3xx dapat membelokkan request ke IP privat.
   - Encoding parameter kredensial di URL wajib memakai `encodeURIComponent(secret)`.
2. **IP Klien Wajib Pakai [`resolveClientIp`](../assets/safeOutboundUrl.ts)**:
   - Jangan pernah membaca `x-forwarded-for` atau `cf-connecting-ip` langsung dari header bila socket peer adalah IP publik langsung. Hanya percaya header proxy bila IP socket berasal dari loopback/jaringan privat reverse proxy.
3. **Webhook & HMAC Presisi**:
   - Selalu gunakan [`verifyWebhookHmac`](../assets/verifyWebhookHmac.ts) dengan `safeCompareStrings` (panjang byte UTF-8) di atas `rawBody` asli.
   - Dilarang memakai `.includes()` untuk memvalidasi token, signature, atau `client_id` (wajib kesamaan persis `===` atau `safeCompareStrings`).
   - Pada status `PAID`, selalu panggil [`verifySettledAmountAndCurrency`](../assets/verifyWebhookHmac.ts) (cek nominal DAN mata uang) sementara event `PENDING`/`EXPIRED` tidak diblokir oleh perubahan format nominal opsional.
   - Semua stempel waktu kedaluwarsa gateway Indonesia wajib menyertakan offset eksplisit (misal `+07:00` WIB), dilarang memakai `.toISOString().replace('Z', '')`.
4. **Higienitas Pesan & Template**:
   - Dilarang memantulkan isi pesan/keluhan mentah dari pengguna ke dalam email auto-receipt publik (mencegah situs Anda dipakai sebagai relay spam/phishing).
   - HTML-escape seluruh body saat failover ke email, batasi panjang pesan bot eksternal (caption Telegram `<= 1024`, teks `<= 4096`), dan selalu gunakan callback function `() => replacement` saat memakai `String.prototype.replace` agar urutan karakter `$&` atau `$$` di input tidak rusak.
   - Cabut OAuth token (`refresh_token || access_token`) saat pengguna memutuskan integrasi kalender/akun pihak ketiga.

5. **Identitas & Sesi Tidak Boleh Dari Klien**: `tenantId`/`role` wajib berasal dari sesi tervalidasi + membership, bukan body/header. Sesi opaque ber-hash, cookie `__Host-`, permission default-deny, dan step-up auth untuk aksi sensitif (lihat [Auth, RBAC & Session](./auth-rbac-session.md)).

### Stage 3: Frontend Slice (API Client, Sanitizer & Reaktivitas)
1. **Satu Pintu API ([`apiClient.ts`](../assets/apiClient.ts))**:
   - Batasi retry 5xx hanya untuk `GET`, `HEAD`, dan `OPTIONS` (metode non-idempoten seperti `POST` hanya jalan 1 kali).
   - Gunakan mutex `tryRefresh()` bersama agar 10 request 401 bersamaan hanya menembak `/api/auth/refresh` satu kali.
   - Gunakan `buildHeaders()` di seluruh komponen, termasuk tombol ekspor CSV atau unduhan file.
2. **Satu Pintu Sanitasi ([`sanitize.ts`](../assets/sanitize.ts))**:
   - Gunakan `sanitizeCss()` dengan `normalizeCssEscapes()` sebelum memeriksa URL/ekspresi CSS.
   - Gunakan `sanitizeHtml()` yang menyediakan fallback murni tanpa DOM untuk tes Node/Bun.
   - Untuk `<iframe>` eksternal: wajib validasi protokol `https:` dan pasang atribut `sandbox` ketat.
   - Hindari `onclick="fn('...')"` inline string di HTML dinamis; pasang atribut `data-action` + event delegation listener.
3. **Reaktivitas Vue & i18n**: Jangan men-destructure properti reaktif (`useI18n` / computed getter) secara statis di luar konteks reaktif, dan selalu bersihkan listener/timer/observer di `onBeforeUnmount()`.
4. **Memori UI Sebelum & Sesudah**: Baca `docs/ui-manifest.json` sebelum menulis komponen; pakai atau tambah varian yang ada. Setelah selesai, daftarkan komponen/halaman baru (file, props, varian, state) di manifest yang sama dan jalankan `bun run ui:check` (lihat [UI Consistency & Memory Law](./ui-consistency-memory.md)).

### Stage 4: Pre-Flight Differential Audit & Suite Uji Anti-Regresi
Sebelum menganggap tugas/fitur selesai, wajib jalankan checklist + tes untuk 6 skenario wajib ini (bukan sekadar happy path!):
- [ ] **Tes Race Condition (`Promise.allSettled`)**: Tembak 2–5 permintaan bersamaan (check-in tiket, pemakaian kupon terakhir, unggah ke kuota terakhir, ad-click bersamaan) dan pastikan maksimal tepat sesuai kuota/1 yang berhasil.
- [ ] **Tes Anti-SSRF & Spoof IP**: Pastikan redirect 302 menuju `127.0.0.1` diblokir oleh `safeOutboundFetch`, dan header `X-Forwarded-For` palsu dari socket publik diabaikan oleh `resolveClientIp`.
- [ ] **Tes Bypass Sanitasi & XSS**: Uji `sanitizeCss` dengan CSS hex escape (`\6a\61\76\61\73\63\72\69\70\74:`) dan `sanitizeHtml` di runtime tanpa `window`/`DOMParser`.
- [ ] **Tes Kadaluarsa & Otorisasi Mutasi**: Uji endpoint mutasi saat VIP sudah expired atau drip content belum waktunya terbuka.
- [ ] **Tes Env Tanpa Mutasi Getter**: Simpan dan pulihkan `process.env` di `try/finally` tanpa menulis langsung ke objek getter readonly.
- [ ] **Gerbang Memori UI**: `bun run ui:check` lulus; komponen/halaman baru tercatat di `docs/ui-manifest.json`; tidak ada hex/arbitrary value baru.
- [ ] **Gerbang Env Sync**: `bun run env:check` lulus; tidak ada key yatim, duplikat, secret di template, atau referensi kode tanpa definisi.
- [ ] **Gerbang Mutu Penuh**: `bun run typecheck && bun test && bun run build` hijau **0 error** setelah editan terakhir.

---

## Referensi Pendukung

Playbook ini tidak berdiri sendiri. Saat menyentuh area berikut, baca dokumen pasangannya:

| Area | Dokumen |
| :--- | :--- |
| Login, role, sesi, tenant | [Auth, RBAC & Session](./auth-rbac-session.md) |
| Komponen/halaman baru, konsistensi UI | [UI Consistency & Memory Law](./ui-consistency-memory.md) |
| Env drift, key mati, secret bocor | [Env Single-Source & Sync Law](./env-config-sync.md) |
| Unit/integration/E2E, flaky test | [Testing Strategy](./testing-strategy.md) |
| Build, migrasi, rilis, rollback | [Deployment & CI/CD](./deployment-cicd.md) |
| Log, metrik, health, alert | [Observability & Incident Response](./observability.md) |
| Job async, cron, retry, idempoten | [Background Jobs & Queue](./background-jobs-queue.md) |
| Email verifikasi/struk/OTP | [Transactional Email](./transactional-email.md) |
