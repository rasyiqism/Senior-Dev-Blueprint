# Rasyiqi Transactional Email Specification

Email transaksional adalah bagian dari alur bisnis: verifikasi, reset password, struk, OTP, notifikasi pesanan. Jika gagal atau masuk spam, pengguna terkunci. Jika tidak aman, domain Anda dipakai untuk phishing.

Dokumen ini melengkapi [Background Jobs & Queue](./background-jobs-queue.md) dan [Security & Compliance](./security-compliance.md).

---

## 1. Transaksional vs Marketing

| | Transaksional | Marketing |
| :--- | :--- | :--- |
| Pemicu | Aksi pengguna/transaksi | Kampanye |
| Base legal | Kontrak/layanan | Consent |
| Unsubscribe | Tidak wajib (kecuali regulasi lokal) | Wajib, satu klik |
| Domain | Subdomain terpisah, mis. `mail.domain.com` | Subdomain terpisah, mis. `news.domain.com` |

Pisahkan **subdomain pengirim** agar reputasi marketing tidak merusak email penting. Jangan pernah mengirim keduanya dari domain apex yang sama.

---

## 2. Autentikasi Domain

Wajib sebelum produksi:

- **SPF**: izinkan hanya provider yang benar-benar dipakai.
- **DKIM**: tanda tangani semua email keluar; rotasi kunci berkala.
- **DMARC**: mulai `p=none` untuk observasi, naik ke `p=quarantine` lalu `p=reject` setelah yakin.
- **Return-Path/MAIL FROM** konsisten dengan SPF.
- Pantau laporan DMARC agregat; perbaiki sumber yang gagal.

Tanpa ketiganya, email transaksional akan sering masuk spam atau ditolak.

---

## 3. Provider & Failover

- Bungkus provider di balik **satu antarmuka** `sendEmail({ to, template, data, idempotencyKey })`.
- **Failover hanya untuk email kritis** (OTP, reset password, verifikasi) dan hanya pada kegagalan infrastruktur (5xx/timeout). Lihat pola [fallback proporsional](./architecture-patterns.md).
- Jangan failover untuk email non-kritis; lebih baik retry dengan backoff.
- Catat provider, message id, status, dan error per percobaan.

---

## 4. Kirim Lewat Queue, Bukan di Request

Email adalah operasi IO eksternal yang bisa lambat/gagal.

```ts
await db.transaction(async (tx) => {
  await tx.insert(users).values({ ... })
  await tx.insert(jobs).values({
    type: 'email.send',
    payload: { template: 'verify-email', userId, token },
    idempotency_key: `email:verify:${userId}`,
  })
})
```

Aturan:
- Enqueue **di dalam transaksi** yang sama dengan data bisnis (outbox).
- Handler email idempoten: cek `email_log` sebelum kirim.
- Retry dengan backoff; **jangan retry 4xx permanen** (alamat invalid, suppressed).
- Timeout ketat (mis. 10s); jangan menahan job menunggu provider lambat.

---

## 5. Keamanan Konten

Email adalah vektor injeksi dan phishing.

- **Jangan pernah** menyisipkan input pengguna mentah ke HTML. Escape semua nilai.
- Jangan memantulkan isi pesan/keluhan pengguna ke email auto-receipt publik (relay spam/phishing).
- Gunakan function replacer agar `$&`/`$$` tidak merusak template:

```ts
html = html.replace('{{name}}', () => escapeHtml(user.name))
```

- Subject juga di-escape dan dibatasi panjangnya; jangan masukkan PII sensitif ke subject.
- Link wajib absolut, `https:`, dan **allowlist domain**—jangan render URL dari input tanpa validasi.
- Token reset/verifikasi: acak, sekali pakai, expiry pendek, tidak di-log.
- Lampiran: hindari; jika perlu, batasi tipe & ukuran, jangan pernah eksekusi konten pengguna.

---

## 6. Template

- Setiap email punya **HTML + plain text**. Plain text bukan opsional.
- Inline CSS; banyak klien membuang `<style>` eksternal. Lebar maksimal 600px, satu kolom.
- Uji dark mode; jangan mengandalkan warna saja untuk makna.
- Gunakan tabel layout sederhana untuk kompatibilitas; hindari flex/grid modern di email.
- Sertakan preheader, `alt` gambar, dan identitas pengirim yang jelas.
- Footer: nama bisnis, alamat/identitas legal, dan tautan bantuan.
- Jangan memuat aset dari domain yang tidak Anda kontrol (tracking pihak ketiga) untuk email sensitif.

---

## 7. Deliverability

- **Suppression list**: hard bounce, keluhan spam, dan unsubscribe marketing tidak boleh dikirimi lagi.
- Proses **bounce & complaint webhook** dari provider; perbarui status kontak.
- Panaskan domain/IP secara bertahap untuk volume besar.
- Jaga rasio bounce < 2% dan complaint < 0.1%.
- Untuk marketing, sediakan `List-Unsubscribe` + `List-Unsubscribe-Post` (one-click).
- Jangan membeli daftar email. Jangan mengirim ke alamat yang tidak pernah opt-in untuk marketing.

---

## 8. Observability Email

Catat:
- `email_log`: id, userId, template, provider, providerMessageId, status (`queued|sent|delivered|bounced|complained|failed`), errorCode, createdAt.
- Metrik: terkirim, gagal, bounce, complaint, latency kirim, ukuran antrean email.
- Alert: kegagalan provider kritis, lonjakan bounce, OTP gagal terkirim.

Jangan log isi email atau token di log aplikasi.

---

## 9. Pengujian

- Preview template dengan data contoh (termasuk nama sangat panjang dan unicode).
- Uji di klien utama (Gmail, Outlook, Apple Mail) dan mode gelap.
- Cek semua tautan (status 200, domain benar) sebelum rilis.
- Uji alur: enqueue → worker → provider mock → status `sent`; lalu kasus provider 5xx → retry → sukses.
- Uji idempotensi: job yang sama dua kali → satu email.
- Uji suppression: alamat bounce tidak dikirimi lagi.

---

## 10. Checklist

- [ ] Subdomain transaksional terpisah dari marketing.
- [ ] SPF, DKIM, DMARC terpasang dan dipantau.
- [ ] Pengiriman lewat queue dengan idempotency key dan `email_log`.
- [ ] Handler idempoten; retry backoff; 4xx permanen tidak di-retry.
- [ ] Semua input di-escape (function replacer); subject dibatasi; link allowlist.
- [ ] HTML + plain text, inline CSS, lebar 600px, dark mode diuji.
- [ ] Suppression list + webhook bounce/complaint diproses.
- [ ] Metrik & alert email aktif; token/PII tidak di-log.
- [ ] Template & tautan diuji sebelum rilis; failover hanya untuk email kritis.
