# Rasyiqi Background Jobs & Queue Specification

Pekerjaan lambat, tidak pasti, atau bisa gagal berulang **tidak boleh** dijalankan di dalam request HTTP. Request harus cepat dan bisa diulang; pekerjaan berat dipindahkan ke queue dengan status yang bisa diamati.

---

## 1. Kapan Memakai Queue

Pakai job untuk:
- email/notifikasi, webhook keluar, panggilan API pihak ketiga;
- generate gambar/PDF/laporan, resize/upload media;
- backfill migrasi data, rekonsiliasi pembayaran;
- pekerjaan terjadwal (cron: laporan harian, kedaluwarsa langganan, pengingat).

Jangan pakai job untuk:
- hal yang harus **atomik** dengan response (mis. validasi input, penulisan inti transaksi);
- pekerjaan yang hasilnya dibutuhkan langsung oleh pengguna (kecuali status "sedang diproses" yang jelas).

**Outbox pattern**: jika job harus dibuat bersamaan dengan data bisnis, tulis job ke tabel yang sama **di dalam transaksi** yang sama. Jangan enqueue ke broker eksternal sebelum commit—bisa mengirim job untuk transaksi yang gagal.

---

## 2. Semantik Pengiriman

- **At-least-once** adalah default realistis. Anggap setiap job bisa dijalankan lebih dari sekali.
- **Exactly-once hampir mustahil**; yang benar adalah **at-least-once + handler idempoten**.
- Handler wajib memeriksa state sebelum berefek: "sudah dikirim?", "sudah dibayar?", "sudah pernah diproses job key ini?".

---

## 3. Skema Queue Berbasis Database

Untuk skala kecil–menengah, queue di Postgres sudah cukup dan menghilangkan broker tambahan.

```sql
CREATE TABLE jobs (
  id            bigserial PRIMARY KEY,
  type          text NOT NULL,
  payload       jsonb NOT NULL,
  idempotency_key text UNIQUE,          -- NULL jika tidak wajib unik
  status        text NOT NULL DEFAULT 'pending', -- pending|running|done|failed|dead
  attempts      int  NOT NULL DEFAULT 0,
  max_attempts  int  NOT NULL DEFAULT 8,
  run_at        timestamptz NOT NULL DEFAULT now(),
  locked_at     timestamptz,
  locked_by     text,
  last_error    text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX jobs_claim_idx ON jobs (status, run_at)
  WHERE status = 'pending';
```

Klaim job secara atomik dengan `FOR UPDATE SKIP LOCKED` agar banyak worker tidak berebut:

```sql
WITH claimed AS (
  SELECT id FROM jobs
  WHERE status = 'pending' AND run_at <= now()
  ORDER BY run_at
  LIMIT $1
  FOR UPDATE SKIP LOCKED
)
UPDATE jobs j
SET status = 'running', locked_at = now(), locked_by = $2, attempts = attempts + 1
FROM claimed
WHERE j.id = claimed.id
RETURNING j.*;
```

---

## 4. Worker

```ts
const WORKER_ID = `${process.env.HOSTNAME}:${process.pid}`
let running = true

while (running) {
  const jobs = await claimJobs(10, WORKER_ID)
  if (jobs.length === 0) { await sleep(1000); continue }

  await Promise.allSettled(jobs.map(async (job) => {
    try {
      await runHandler(job.type, job.payload)
      await markDone(job.id)
    } catch (err) {
      const retry = job.attempts < job.maxAttempts
      await markFailed(job.id, err, retry ? backoff(job.attempts) : null)
    }
  }))
}

process.on('SIGTERM', () => { running = false }) // berhenti ambil job baru, selesaikan yang jalan
```

Aturan worker:
- **Idempoten**: aman dijalankan dua kali. Gunakan `idempotency_key` atau cek state di DB.
- **Backoff eksponensial + jitter**: `min(cap, base * 2^attempts) * (0.5 + random()/2)`. Hindari retry serentak.
- **Batas percobaan**: setelah `max_attempts`, pindah ke `dead` dan picu alert—jangan retry selamanya.
- **Timeout per job**: job yang menggantung harus dianggap gagal dan di-recover.
- **Visibility timeout**: job `running` dengan `locked_at` terlalu lama dikembalikan ke `pending` oleh sweeper.
- **Graceful shutdown**: berhenti mengklaim, selesaikan job aktif, lepas lock.
- **Logging**: `jobId`, `type`, `attempt`, `duration`, `outcome` (tanpa payload sensitif).

---

## 5. Idempotensi & Deduplikasi

Tiga lapis yang saling melengkapi:

1. **Unique key di queue**: `idempotency_key` mencegah job duplikat dibuat (mis. `email:welcome:user_123`).
2. **Guard di handler**: cek status domain sebelum efek (`if (order.status === 'PAID') return`).
3. **Unique constraint di DB**: jaminan terakhir, mis. satu baris `email_log(provider_message_id)`.

Untuk API eksternal, kirim **idempotency key** milik provider (mis. Stripe `Idempotency-Key`) agar retry tidak menggandakan efek.

---

## 6. Job Terjadwal (Cron)

- Gunakan satu scheduler terpusat (bukan cron di setiap instance) atau advisory lock agar tidak jalan ganda.
- Simpan jadwal di kode/config, bukan di crontab server yang tak terdokumentasi.
- Setiap job terjadwal harus **idempoten** dan mencatat `lastRunAt`.
- Hormati timezone eksplisit (`Asia/Jakarta`), terutama untuk laporan harian dan kedaluwarsa.
- Untuk job panjang, pecah per batch dengan checkpoint agar bisa dilanjutkan.

---

## 7. Pemantauan Queue

Wajib dipantau:
- **depth**: jumlah `pending`;
- **age**: umur job tertua (indikator utama macet);
- **failure rate** per `type`;
- **dead count** dan pertumbuhannya;
- durasi eksekusi p95 per `type`.

Alert bila job tertua > 5 menit, dead letter bertambah, atau failure rate > 5% selama 10 menit.

Sediakan halaman admin untuk: melihat job gagal, retry manual, dan menandai `dead` sebagai selesai. Jangan biarkan retry manual tanpa audit.

Aturan alat pemulihan:

- **Retry per job dan bulk** dengan permission admin/operator, alasan wajib, dan audit (siapa, kapan, berapa job).
- Tampilkan `attempts`, error terakhir yang sudah disanitasi, `nextRetryAt`, dan payload teredaksi—bukan hanya status `failed`.
- Replay harus lewat **handler yang sama** dan idempoten; dilarang mengubah status job langsung di SQL atau menyalin payload manual.
- Bulk requeue dibatasi (rate limit) agar provider yang sedang down tidak dibanjiri lagi.
- Menandai `dead` sebagai selesai wajib disertai catatan penyebab; jangan menyembunyikan kegagalan.
- Sediakan **graceful degradation**: bila provider eksternal down, job tetap antre dengan backoff, UI menampilkan status jujur, dan fitur lain tidak ikut mati.

---

## 8. Anti-Pattern

- Menjalankan email/webhook langsung di handler HTTP lalu berharap request tidak timeout.
- Enqueue sebelum commit transaksi (job untuk data yang tidak jadi tersimpan).
- Retry tanpa batas atau tanpa backoff.
- Handler yang tidak idempoten pada queue at-least-once.
- Cron di setiap instance tanpa lock → pekerjaan ganda.
- Menyimpan payload berisi PII/token di queue tanpa enkripsi/retensi.
- Menelan error tanpa log lalu menandai job `done`.

---

## 9. Checklist

- [ ] Pekerjaan lambat/fragile dipindahkan ke queue, bukan di request.
- [ ] Job dibuat dalam transaksi yang sama dengan data bisnis (outbox).
- [ ] Handler idempoten + `idempotency_key`/unique constraint.
- [ ] Backoff eksponensial + jitter, `max_attempts`, dead letter + alert.
- [ ] Klaim atomik `FOR UPDATE SKIP LOCKED`; visibility timeout untuk job macet.
- [ ] Graceful shutdown worker; job aktif diselesaikan.
- [ ] Cron terpusat + lock, timezone eksplisit, batch + checkpoint.
- [ ] Metrik depth/age/failure/dead + halaman admin retry ber-audit.
