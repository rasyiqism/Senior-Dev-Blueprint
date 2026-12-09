# Seed-First Data Law

**Demo data hanya boleh hidup di satu tempat: skrip seed.** Bukan di komponen, bukan di controller, bukan di `fallback` saat API kosong, bukan di fixture inline, bukan di halaman contoh.

Aturan ini berlaku untuk semua proyek dan semua signature style. Ia melengkapi [Architecture & Patterns](./architecture-patterns.md) §5A dan [Testing Strategy](./testing-strategy.md).

---

## 1. Yang Dilarang

### A. Array demo di dalam komponen

```vue
<!-- ❌ DILARANG -->
<script setup lang="ts">
const products = [
  { id: '1', name: 'Produk A', price: 100000 },
  { id: '2', name: 'Produk B', price: 200000 },
]
</script>
```

### B. Fallback demo saat data kosong

```ts
// ❌ DILARANG: menutupi empty state dengan data palsu
const items = await fetchProducts()
const rows = items.length ? items : DEMO_PRODUCTS
```

Empty state adalah state nyata yang wajib dirancang. Jangan menipu pengguna (dan diri sendiri) dengan data palsu.

### C. API/controller mengembalikan data hardcoded

```ts
// ❌ DILARANG: endpoint "sementara" yang lolos ke produksi
app.get('/api/products', () => [
  { id: '1', name: 'Produk A', price: 100000 },
])
```

### D. Statistik, testimoni, logo, dan rating palsu di UI

```html
<!-- ❌ DILARANG -->
<p>Dipercaya 10.000+ pengguna</p>
<blockquote>"Aplikasi terbaik!" — Budi, CEO</blockquote>
```

Angka sosial dan testimoni wajib berasal dari data nyata, atau tidak ditampilkan sama sekali.

### E. Fixture inline di test sebagai pengganti database

```ts
// ❌ DILARANG untuk integration/E2E
const tenant = { id: 't1', name: 'Toko A' }
```

Test integration/E2E wajib memakai **factory + test DB** (lihat [Testing Strategy](./testing-strategy.md)), bukan objek literal yang tidak pernah menyentuh skema.

### F. Mode demo tersembunyi di kode produksi

```ts
// ❌ DILARANG
if (import.meta.env.DEV) return MOCK_DATA
```

Jika butuh data contoh, jalankan seed. Jangan menaruh cabang demo di jalur produksi.

---

## 2. Mengapa

- **Empty state tidak pernah diuji** → bug produksi saat data benar-benar kosong.
- **Data palsu bocor ke produksi** → pengguna melihat "Produk A" atau angka karangan.
- **Drift skema** → mock tidak mengikuti kolom, constraint, dan aturan tenant.
- **Test tidak representatif** → lulus dengan mock, gagal dengan SQL nyata.
- **Keamanan & i18n tidak teruji** → mock tidak punya `tenantId`, mata uang, timezone, atau terjemahan.
- **Sulit dibersihkan** → data demo tersebar di puluhan file.

---

## 3. Satu Sumber: Skrip Seed

Lokasi standar: `src/server/db/seed.ts` (atau `src/server/core/db/seed.ts`). Dipecah per domain, bukan satu file raksasa.

```text
src/server/db/
├── schema.ts
├── seed.ts              # orchestrator: pilih domain + environment guard
└── seeds/
    ├── users.ts
    ├── tenants.ts
    ├── products.ts
    └── reference.ts     # role, plan, provinsi, pajak (boleh di prod)
```

Seed wajib punya 6 sifat:

| Sifat | Arti |
| :--- | :--- |
| **Deterministik** | ID, waktu, dan nilai tetap; dijalankan dua kali menghasilkan data yang sama. |
| **Idempoten** | Aman dijalankan ulang; memakai upsert, bukan insert buta. |
| **Terisolasi environment** | Menolak produksi kecuali reference seed dengan izin eksplisit. |
| **Transaksional** | Satu transaksi; gagal di tengah = tidak ada data setengah jadi. |
| **Tanpa network** | Tidak memanggil API eksternal saat seed. |
| **Berversi** | Ada `SEED_VERSION`; perubahan data demo tercatat. |

---

## 4. Determinisme

```ts
// ✅ waktu tetap, bukan Date.now()
export const SEED_NOW = new Date('2026-01-01T00:00:00+07:00')

// ✅ ID tetap dan mudah dibaca, bukan UUID acak
const OWNER_ID = 'usr_seed_owner'
const PRODUCT_ID = 'prd_seed_kopi_susu'
```

Aturan:
- Dilarang `Date.now()`, `new Date()` tanpa argumen, `Math.random()`, atau `crypto.randomUUID()` di data demo.
- Jika memakai faker, set **seed tetap** dan versi library yang dipin; output harus stabil antar mesin.
- Uang memakai integer unit terkecil (IDR rupiah penuh) dan nilai tetap.
- Waktu memakai offset eksplisit (`+07:00`), bukan bergantung timezone mesin.
- Urutan insert deterministik agar snapshot/log stabil.

---

## 5. Idempotensi

Gunakan **upsert berdasarkan natural key atau ID tetap**.

```ts
await tx.insert(users).values({
  id: OWNER_ID,
  email: 'owner@seed.local',
  name: 'Owner Seed',
  role: 'admin',
  createdAt: SEED_NOW,
  updatedAt: SEED_NOW,
}).onConflictDoUpdate({
  target: users.id,
  set: { name: 'Owner Seed', role: 'admin', updatedAt: SEED_NOW },
})
```

Aturan:
- Jangan `DELETE` lalu `INSERT` ulang di environment bersama; itu memutus referensi dan menghapus data nyata.
- `--reset` hanya untuk lokal/test, wajib butuh flag eksplisit dan **menolak produksi**.
- Seed ulang tidak boleh menggandakan baris (uji: jalankan dua kali, hitung baris sama).
- Jika data sudah diubah pengguna, seed tidak boleh menimpanya tanpa `--force`.

---

## 6. Environment Guard

```ts
function assertSeedAllowed(mode: 'demo' | 'reference', opts: { force?: boolean }) {
  const isProd = process.env.NODE_ENV === 'production'
  if (mode === 'reference') return // reference data boleh, tetap idempoten
  if (!isProd) return
  if (opts.force && process.env.SEED_ALLOW_PRODUCTION === 'true') return
  throw new Error(
    'Menolak seed demo di production. Pakai --force + SEED_ALLOW_PRODUCTION=true hanya untuk reference data.'
  )
}
```

Aturan:
- **Default menolak** produksi untuk data demo.
- Dua gerbang: flag CLI **dan** env eksplisit; jangan satu.
- Seed produksi hanya untuk **reference data** (role, permission, plan, pajak, provinsi), bukan user/order/testimoni palsu.
- Log environment + mode di awal seed agar jelas apa yang dijalankan.

---

## 7. Seed vs Factory vs Fixture

| Alat | Dipakai untuk | Menyentuh DB? |
| :--- | :--- | :--- |
| **Seed** | Kondisi awal dev/demo/E2E | Ya, database nyata |
| **Factory** | Membuat objek per-test dengan override | Ya (test DB) |
| **Fixture** | Input parser/formatter, payload webhook | Tidak |
| **Test double** | Meniru API eksternal (payment, email) | Tidak |

- Seed **bukan** pengganti factory. Test tetap membuat data sendiri lewat factory agar terisolasi.
- Fixture statis hanya untuk unit test parsing; jangan dirender sebagai data produk.
- Test double hanya untuk dependency eksternal, bukan untuk database sendiri.

---

## 8. Empty State Adalah Default

UI wajib dirancang untuk 0 item:

- loading → skeleton sesuai dimensi;
- kosong → empty state bermartabat + aksi jelas ("Tambah produk pertama");
- error → pesan jujur + tombol coba lagi;
- ada data → render data nyata.

Dilarang:
- `if (!items.length) items = DEMO_ITEMS`;
- menyembunyikan section kosong tanpa menjelaskan;
- menampilkan angka/grafik karangan saat data belum ada.

---

## 9. Reference Data di Produksi

Sebagian data memang harus ada di setiap environment (role, permission, plan, tarif pajak, daftar provinsi). Perlakukan seperti migrasi:

- disimpan di `seeds/reference.ts`, bukan di komponen;
- idempoten + berversi;
- dijalankan saat deploy/migrasi, bukan manual;
- perubahan reference data lewat review, bukan edit langsung di DB.

Yang **tidak boleh** di-seed ke produksi: user demo, order demo, testimoni, rating, statistik sosial.

---

## 10. CI, E2E & Demo

- E2E: jalankan `bun run db:seed:e2e` sebelum suite; reset lewat transaksi/truncate, bukan `--reset` ke DB bersama.
- CI tidak boleh butuh network untuk seed.
- Demo environment memakai seed yang sama dengan lokal; jangan data terpisah yang tidak terawat.
- Seed harus selesai cepat (< 5 detik untuk data kecil) dan memberi ringkasan jumlah baris.

---

## 11. Audit: Cara Menemukan Pelanggaran

Cari pola berikut di PR:

```bash
# array literal besar di komponen/route
rg -n "const (mock|dummy|sample|demo|fallback)[A-Za-z]*\s*=\s*\[" src

# cabang demo tersembunyi
rg -n "import\.meta\.env\.DEV|NODE_ENV.*development" src/client src/server

# angka/testimoni karangan
rg -n "10\.000\+|dipercaya|testimoni|rating" src/client

# objek literal di test integration
rg -n "const .* = \{ id: '" src/__tests__
```

Tambahkan aturan lint/kode-review: **tidak ada array data domain di `src/client` atau `src/server/routes`.** Data domain hanya boleh berasal dari DB/API.

---

## 12. Checklist

- [ ] Tidak ada array data demo di komponen, composable, atau route.
- [ ] Tidak ada fallback demo saat API kosong/error.
- [ ] Tidak ada statistik, testimoni, logo, atau rating karangan.
- [ ] Seed berada di `src/server/db/seed*.ts` dan dipecah per domain.
- [ ] Seed deterministik (ID/waktu/nilai tetap, tanpa random tak ter-seed).
- [ ] Seed idempoten (upsert), aman dijalankan dua kali.
- [ ] Seed menolak produksi untuk data demo; reference data terpisah dan berversi.
- [ ] `--reset` hanya lokal/test dan eksplisit.
- [ ] E2E memakai seed + factory, bukan fixture inline.
- [ ] Empty state, loading, dan error state dirancang untuk 0 data.
- [ ] Audit `rg` di §11 bersih di PR.
