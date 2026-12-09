# Rasyiqi Observability & Incident Response

Sistem yang tidak bisa diamati tidak bisa dipercaya. Observability bukan "pasang Sentry lalu selesai"; ia menjawab tiga pertanyaan: **apa yang terjadi, di mana, dan mengapa**—tanpa harus menebak atau menambah log sambil panik.

---

## 1. Tiga Pilar

| Pilar | Menjawab | Alat minimal |
| :--- | :--- | :--- |
| **Logs** | Apa yang terjadi pada satu request/kejadian? | JSON log terstruktur ke stdout |
| **Metrics** | Seberapa sering/cepat/lambat secara agregat? | Counter, histogram, gauge |
| **Traces** | Di mana waktu habis di sepanjang request? | Span per query/HTTP call |

Mulai dari log + metrics; tambah tracing saat ada banyak service/IO. Jangan menunda log terstruktur sampai produksi.

---

## 2. Log Terstruktur

Satu baris JSON per event, bukan string bersambung.

```ts
type Level = 'debug' | 'info' | 'warn' | 'error'

export function log(level: Level, event: string, fields: Record<string, unknown> = {}) {
  const line = {
    ts: new Date().toISOString(),
    level,
    event,
    service: process.env.SERVICE_NAME,
    release: process.env.GIT_SHA,
    ...fields,
  }
  // redaksi field sensitif sebelum ditulis
  process.stdout.write(JSON.stringify(redact(line)) + '\n')
}
```

Aturan:
- **Wajib** sertakan `requestId` (dibuat di edge/middleware) dan, bila relevan, `userId`/`tenantId` (hash bila perlu).
- **Correlation lintas service/job**: teruskan `requestId`/`traceId` ke outbound HTTP, queue payload, webhook, dan worker. Satu request pengguna harus bisa ditelusuri dari log API → job → email. Jangan membuat ID baru di tengah alur.
- **Jangan** log password, token, cookie, API key, isi kartu, atau PII mentah. Redaksi terpusat, bukan ingat-ingat.
- Level: `debug` (lokal), `info` (peristiwa bisnis), `warn` (degradasi, retry), `error` (gagal yang butuh perhatian).
- Log sekali di boundary (handler/worker), jangan mengulang log yang sama di tiap layer.
- Sertakan durasi (`ms`), status code, dan error `code` yang stabil—bukan hanya `error.message`.

---

## 3. Error Tracking

- Kirim error server + client ke tracker (mis. Sentry) dengan `release`/`GIT_SHA`, environment, dan `requestId`.
- **Source map** di-upload saat build agar stack trace terbaca; jangan publikasikan source map mentah jika tidak perlu.
- Kelompokkan berdasarkan fingerprint (error + lokasi), bukan pesan mentah yang mengandung ID.
- Tangkap error di boundary: HTTP handler, worker job, Vue `onErrorCaptured`/error boundary.
- Jangan mengirim data sensitif ke tracker; gunakan `beforeSend` untuk scrub.
- Tandai error yang **diharapkan** (validasi 4xx) agar tidak membanjiri alert.

---

## 4. Metrics

Gunakan pola **RED** untuk endpoint dan **USE** untuk resource:

| Pola | Metrik |
| :--- | :--- |
| RED | Rate (req/detik), Errors (5xx & 4xx), Duration (p50/p95/p99) |
| USE | Utilization, Saturation, Errors (CPU, RAM, koneksi DB, disk) |

Metrik bisnis yang wajib (sedikit tapi bermakna):
- pesanan dibuat vs dibayar, tingkat gagal checkout;
- login gagal, 403 tenant-boundary;
- panjang & umur antrean job;
- email terkirim/gagal/bounce;
- webhook diterima/ditolak.

Aturan:
- **Low cardinality**: jangan jadikan `userId`/`orderId` label metrik.
- Histogram untuk latency, bukan rata-rata saja (rata-rata menyembunyikan ekor).
- Alert berbasis gejala pengguna (error rate, latency, antrean menua), bukan CPU 80% semata.

---

## 5. Health Check

```ts
// liveness: proses hidup, TANPA dependency
GET /healthz -> 200 { ok: true }

// readiness: siap menerima trafik
GET /readyz -> cek DB (SELECT 1), cache, dan dependency kritis
             -> 200 jika siap, 503 jika tidak
```

- Liveness yang mengecek DB akan menyebabkan restart loop saat DB down—jangan.
- Readiness boleh gagal sementara; load balancer berhenti mengirim trafik.
- Jangan bocorkan versi/detail internal di response publik.

---

## 6. Audit Log (Keamanan)

Berbeda dari log aplikasi: audit log adalah catatan **siapa melakukan apa**, tahan lama dan tidak bisa diubah pengguna.

Catat minimal:
- login sukses/gagal, logout, reset password, perubahan role;
- pembuatan/pencabutan API token & sesi;
- perubahan data sensitif (harga, payout, konfigurasi tenant);
- akses ditolak (403) dan percobaan boundary lintas tenant.

Simpan `actorUserId`, `tenantId`, `action`, `targetType`, `targetId`, `ipHash`, `createdAt`. Jangan simpan PII berlebihan. Retensi sesuai kebijakan (mis. 90–365 hari).

---

## 7. Alert & On-Call

Alert yang baik: **gejala yang dialami pengguna**, **bisa ditindaklanjuti**, dan **tidak berisik**.

Contoh ambang awal (sesuaikan baseline):
- error rate 5xx > 2% selama 5 menit;
- p95 latency endpoint kritis > 1s selama 10 menit;
- job tertua di antrean > 5 menit;
- webhook gagal > 5% selama 10 menit;
- login gagal melonjak 10× baseline.

Aturan:
- Setiap alert punya **runbook**: apa artinya, cara cek, cara mitigasi, kapan rollback.
- Hindari alert per-error; agregasi dan deduplikasi.
- Bedakan halaman (page, butuh respons segera) vs tiket (tidak mendesak).
- Tinjau alert setelah insiden: hapus yang tidak pernah actionable.

---

## 8. Frontend Observability

- Laporkan **Web Vitals** (LCP, INP, CLS) dari pengguna nyata, dengan sampling.
- Tangkap error global + `unhandledrejection`; kirim dengan rilis & route.
- Ukur funnel kritis (mulai checkout → bayar) tanpa mengirim PII.
- Hormati consent/privacy: jangan kirim data pribadi ke analytics pihak ketiga tanpa dasar.

---

## 9. Insiden: Alur Singkat

1. **Deteksi** (alert/laporan) → buka insiden, tetapkan satu incident commander.
2. **Mitigasi dulu, akar masalah kemudian**: rollback, feature flag off, scale up, atau nonaktifkan job bermasalah.
3. **Komunikasi** status ke pengguna/tim secara berkala dan jujur.
4. **Verifikasi** pulih lewat metrik & smoke test.
5. **Postmortem tanpa menyalahkan**: timeline, akar penyebab, mengapa lolos, aksi perbaikan dengan pemilik & tenggat.

### Operasional & pemulihan untuk tim support

- **Runbook per integrasi**: gejala, cara cek kesehatan, retry manual, kontak vendor, dan kill switch—bukan hanya nama alert.
- **Penelusuran**: support bisa mencari `requestId`, user/tenant, job, dan webhook dalam satu tampilan; jangan minta mereka membaca log mentah.
- **Retry manual yang aman**: permission-gated, idempoten, ber-alasan, dan diaudit (lihat [Background Jobs](./background-jobs-queue.md) §7).
- **Graceful degradation**: bila layanan eksternal down, tampilkan status terbatas yang jujur dan tetap layani fitur inti; jangan biarkan satu provider mematikan seluruh aplikasi.
- **Status & komunikasi**: halaman status internal/publik, estimasi pemulihan, dan catatan setelah insiden.
- **Verifikasi pemulihan**: jalankan smoke test dan rekonsiliasi data, bukan hanya memastikan alert berhenti.

---

## 10. Checklist

- [ ] Log JSON terstruktur dengan `requestId`, `release`, dan redaksi PII.
- [ ] `requestId`/`traceId` diteruskan ke outbound call, queue payload, webhook, dan worker (satu alur bisa ditelusuri ujung ke ujung).
- [ ] Error tracker menerima error server + client dengan source map.
- [ ] Metrics RED + USE + metrik bisnis kunci; kardinalitas terkendali.
- [ ] `/healthz` tanpa dependency; `/readyz` mengecek dependency kritis.
- [ ] Audit log untuk event auth & perubahan sensitif, retensi jelas.
- [ ] Alert berbasis gejala, punya runbook, tidak berisik.
- [ ] Web Vitals & error frontend terpantau.
- [ ] Ada alur insiden + postmortem tanpa blame.
