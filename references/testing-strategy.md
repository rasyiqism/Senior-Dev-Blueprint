# Rasyiqi Testing Strategy (Unit, Integration, E2E)

Tujuan testing bukan mengejar angka coverage, tapi **membuat bug yang sama tidak bisa kembali**. Dokumen ini memperluas quality gate di [Tech Stack & Tooling](./stack-tooling.md) dan dipakai bersama [Zero-Bug Lifecycle](./zero-bug-lifecycle.md).

---

## 1. Prinsip

1. **Uji perilaku, bukan implementasi.** Test terhadap input → output/efek, bukan nama fungsi privat atau urutan pemanggilan internal.
2. **Piramida, bukan es krim.** Banyak unit cepat, cukup integration untuk batas sistem, sedikit E2E untuk alur uang/kritis.
3. **Deterministik.** Tidak ada `sleep`, tidak ada waktu nyata, tidak ada network nyata. Test yang flaky diperlakukan sebagai bug.
4. **Setiap bug dapat regression test.** Perbaikan bug tanpa test penjaga berarti bug itu akan kembali.
5. **Test adalah dokumentasi hidup.** Nama test menjelaskan perilaku bisnis, bukan nama method.

| Layer | Porsi | Kecepatan | Yang diuji |
| :--- | :--- | :--- | :--- |
| Unit | ~70% | ms | Pure function: kalkulasi, kupon, HMAC, sanitasi, permission map, state machine. |
| Integration | ~20% | < 1s | Route handler + DB nyata (test DB), transaksi, tenant guard, webhook pipeline. |
| E2E | ~10% | detik | Alur penuh: checkout, login/sesi, isolasi tenant, alur admin kritis. |

---

## 2. Unit Test

```ts
import { describe, expect, it } from 'bun:test'
import { applyCoupon } from '@/core/pricing/coupon'

describe('applyCoupon', () => {
  it('menolak kupon kedaluwarsa', () => {
    const result = applyCoupon({ total: 100_000, coupon: expiredCoupon, now: FIXED_NOW })
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('EXPIRED')
  })

  it('tidak pernah menghasilkan total negatif', () => {
    const result = applyCoupon({ total: 1_000, coupon: bigDiscount, now: FIXED_NOW })
    expect(result.total).toBe(0)
  })
})
```

Aturan unit:
- Ekstrak logika bisnis ke **pure function** di `core/` — jangan menguji lewat komponen Vue.
- Uji **batas**: 0, negatif, angka sangat besar, string kosong, unicode, timezone.
- Uji **invarian keamanan** secara eksplisit: anti-SSRF, timing-safe compare, tenant filter, CSS escape.
- Jangan mock fungsi yang sedang diuji. Mock hanya dependency eksternal (waktu, random, network).

---

## 3. Integration Test (Handler + Database)

Gunakan **database nyata** (Postgres test instance), bukan mock ORM. Banyak bug hanya muncul di SQL, constraint, dan transaksi.

```ts
// test helper: satu skema per worker, migrasi sekali, rollback per test
export async function withTestDb(fn: (db: Db) => Promise<void>) {
  await db.execute(sql`BEGIN`)
  try {
    await fn(db)
  } finally {
    await db.execute(sql`ROLLBACK`)
  }
}
```

```ts
it('merchant B tidak bisa membaca produk merchant A', async () => {
  await withTestDb(async (db) => {
    const a = await seedTenant(db, 'A')
    const b = await seedTenant(db, 'B')
    const product = await seedProduct(db, a.id)

    const res = await app.handle(requestAs(b.session, 'GET', `/api/products/${product.id}`))
    expect(res.status).toBe(404) // bukan 403: jangan bocorkan keberadaan resource
  })
})
```

Aturan integration:
- Pakai **test DB terpisah**; jangan pernah menjalankan test terhadap DB development/produksi.
- Migrasi dijalankan di CI sebelum suite, bukan saat test berjalan.
- Test **race condition** dengan `Promise.allSettled` pada endpoint yang mengubah saldo/stok/kuota.
- Test **idempotency**: kirim webhook/job yang sama dua kali → efek hanya sekali.
- Test **otorisasi negatif** lebih banyak daripada happy path: tanpa sesi, sesi tenant lain, role kurang, resource tenant lain.
- Data test dibuat lewat **factory** yang menulis ke test DB, bukan objek literal inline. Untuk data awal gunakan seed deterministik — lihat [Seed-First Data Law](./seed-first-law.md).

---

## 4. E2E Test (Playwright)

E2E hanya untuk alur yang jika rusak membuat bisnis berhenti.

Skenario wajib:
1. **Checkout**: pilih produk → buat pesanan → webhook `PAID` terverifikasi → saldo/entitlement benar.
2. **Auth lifecycle**: register → verifikasi → login → akses rute terproteksi → logout → sesi mati.
3. **Isolasi tenant**: akun B tidak bisa membuka URL resource akun A.
4. **Alur admin kritis**: ubah harga/stok → tampil di publik → rollback aman.

```ts
// playwright.config.ts
export default defineConfig({
  testDir: 'src/__tests__/e2e',
  retries: process.env.CI ? 1 : 0, // retry hanya untuk mendeteksi flake, bukan menutupinya
  use: { baseURL: process.env.E2E_BASE_URL, trace: 'on-first-retry' },
  webServer: { command: 'bun run preview', url: process.env.E2E_BASE_URL, reuseExistingServer: !process.env.CI },
})
```

Aturan E2E:
- Seed data lewat API/CLI, bukan klik UI berlapis.
- Jangan bergantung pada teks copy yang sering berubah; gunakan `data-testid`.
- Screenshot visual regression hanya untuk halaman stabil, bukan halaman dengan animasi/relative time.
- Setiap E2E harus bisa jalan paralel (data unik per test).

---

## 5. Determinisme: Waktu, Random, Network

- **Waktu**: inject `now()` atau gunakan fake clock. Dilarang `Date.now()` langsung di logika bisnis.
- **Random**: inject RNG atau seed eksplisit untuk kode/token.
- **Network**: inject fetcher; untuk HTTP eksternal gunakan mock server lokal. Jangan pernah memanggil provider nyata di CI.
- **Timezone**: set `TZ=Asia/Jakarta` di CI dan uji kasus `+07:00` serta pergantian hari.

---

## 6. Coverage & Gerbang Mutu

Coverage adalah indikator, bukan target. Yang diwajibkan:

- **Security 100%**: `safeOutboundFetch`, `resolveClientIp`, `safeCompareStrings`, `verifySettledAmountAndCurrency`, `normalizeCssEscapes`, tenant guard.
- **Logic ≥ 85%**: kalkulasi harga/kupon/pajak, kuota, state machine pesanan, RBAC permission map.
- **Tidak ada** penurunan coverage pada file yang diubah (ratchet), kecuali dijelaskan di PR.

```json
{
  "scripts": {
    "test": "bun test src/__tests__/unit --timeout 30000 --parallel=1",
    "test:coverage": "bun test --coverage",
    "test:e2e": "playwright test"
  }
}
```

Gerbang sebelum merge:
1. `bun run typecheck` → 0 error.
2. `bun run lint` → 0 warning.
3. `bun test` → semua lulus, < 30 detik untuk unit.
4. Coverage security 100%, logic ≥ 85%.
5. E2E kritis lulus di CI.

---

## 7. Flaky Test Policy

Test flaky adalah utang yang menutupi bug nyata.

- Dilarang menambah `retry` untuk membuat test hijau.
- Test flaky dipindahkan ke daftar karantina, diberi tiket, dan **diperbaiki dalam sprint yang sama**.
- Penyebab umum: `sleep`, waktu nyata, urutan test saling bergantung, data global, port tetap, animasi.
- Jika bug tidak bisa direproduksi, tambahkan logging/observability, bukan menghapus test.

---

## 8. Anti-Pattern

- Snapshot seluruh halaman untuk mengejar coverage.
- Mock database lalu mengklaim "integration test".
- Menguji getter/setter trivial tanpa nilai bisnis.
- Test yang selalu lulus karena assertion kosong (`expect(true)`).
- Menjalankan test terhadap DB produksi/development bersama.
- Menyembunyikan error dengan `try/catch` kosong di test.
- Menguji implementasi privat (nama fungsi internal) sehingga refactor selalu memecahkan test.

---

## 9. Checklist

- [ ] Logika bisnis ada di pure function dan punya unit test batas.
- [ ] Security helper punya coverage 100% dan kasus serangan eksplisit.
- [ ] Integration test memakai DB nyata terpisah + rollback.
- [ ] Ada test otorisasi negatif (tanpa sesi, tenant lain, role kurang).
- [ ] Ada test race condition (`Promise.allSettled`) dan idempotency.
- [ ] E2E menutup checkout, auth lifecycle, dan isolasi tenant.
- [ ] Waktu/random/network di-inject; tidak ada `sleep` atau network nyata di CI.
- [ ] Bug fix selalu disertai regression test.
- [ ] Test flaky dikarantina dan diperbaiki, bukan di-retry.
- [ ] Semua gerbang mutu hijau sebelum merge.
