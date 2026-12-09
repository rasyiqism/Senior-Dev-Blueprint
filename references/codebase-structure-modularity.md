# Codebase Structure & Modularity Law

Dua kegagalan yang paling sering terjadi:

1. **God file** — satu komponen 800 baris berisi template, state, validasi, fetch, dan format angka. Semua "nanti dirapikan", tidak pernah.
2. **Folder berantakan** — `utils.ts` berisi 30 fungsi tak berhubungan, tipe didefinisikan ulang di 5 file, komponen duplikat dengan nama berbeda.

Hukumnya: **tulis kode dalam bentuk finalnya sejak awal.** Modularitas bukan fase refactor setelah fitur jalan. Ia bagian dari cara menulis fitur itu sendiri.

Dokumen ini melengkapi [Architecture & Patterns](./architecture-patterns.md) §5, [Testing Strategy](./testing-strategy.md), dan [UI Consistency & Memory Law](./ui-consistency-memory.md).

---

## 1. Hukum Inti

1. **Rencanakan file map sebelum mengetik.** Tidak ada kode yang lahir di file yang salah lalu dipindah belakangan.
2. **Satu file, satu peran.** Route bukan service, service bukan repository, komponen bukan halaman.
3. **Batas ukuran adalah kontrak, bukan saran.** Lewat batas = pecah sekarang, di perubahan yang sama.
4. **Arah dependensi satu arah.** Tipe → core → service → route → client. Tidak pernah balik.
5. **DRY untuk pengetahuan, bukan kebetulan.** Aturan bisnis yang sama di dua tempat wajib diekstrak; kemiripan bentuk tunggu sampai pemakaian ketiga.
6. **Impor eksplisit, tanpa barrel.** Setiap impor menyebut file sumbernya.
7. **Tipe dari satu sumber.** Skema validasi → tipe turunan (`z.infer`), bukan interface tulis ulang.
8. **Tidak ada `any`, `@ts-ignore`, atau `as` untuk menyembunyikan masalah struktur.**
9. **Verifikasi otomatis.** `bun run structure:check` harus hijau sebelum tugas dianggap selesai.

---

## 2. File Map Sebelum Mengetik (WAJIB)

Sebelum menulis fitur, buat tabel ini di `docs/progress.md` atau deskripsi PR:

| File | Peran | Isi |
| :--- | :--- | :--- |
| `src/shared/validation/order.ts` | schema | Zod schema + tipe turunan |
| `src/server/modules/orders/schema.ts` | tabel | Definisi Drizzle |
| `src/server/modules/orders/repository.ts` | data | Query murni, tenant-scoped |
| `src/server/modules/orders/service.ts` | bisnis | Transaksi, aturan, otorisasi |
| `src/server/modules/orders/routes.ts` | HTTP | Validasi input, panggil service, map error |
| `src/client/composables/useOrders.ts` | state | Fetch, cache, error, loading |
| `src/client/components/orders/OrderCard.vue` | presentasi | Props + emit, tanpa fetch |
| `src/client/components/orders/OrderForm.vue` | presentasi | Form + validasi klien |
| `src/client/views/OrderListView.vue` | halaman | Susun komponen + composable |
| `src/__tests__/unit/orders/service.test.ts` | test | Aturan bisnis |

Jika tabel ini punya file dengan peran ganda, pecah sebelum menulis. Jika ada file yang tidak jelas perannya, desainnya belum selesai.

---

## 3. Batas Ukuran

| Jenis file | Maksimum | Catatan |
| :--- | ---: | :--- |
| Komponen `.vue` | **250** | Template + script + style |
| Halaman/view `.vue` | **300** | Hanya menyusun, bukan logika |
| Composable | **200** | Satu domain state |
| Route handler | **150** | Validasi + panggil service |
| File modul server | **300** | service/repository/schema masing-masing |
| Core / shared | **300 / 200** | Tanpa dependensi domain |
| Util | **200** | Satu kategori (currency, date, string) |
| Default | **400** | Selain kategori di atas |
| Test | bebas | Tidak dihitung |

Angka ini ada di `structure.config.json` dan ditegakkan `structure:check`.

Batas fungsi (review law, bukan otomatis):

- Fungsi ≤ **40 baris**; jika lebih, hampir selalu ada dua tanggung jawab.
- Parameter ≤ **3**; lebih dari itu pakai objek bernama.
- Nesting ≤ **3** level; pakai early return.
- Tanpa boolean flag parameter (`render(true)` → `render({ compact: true })`).
- Ekspor fungsi publik punya return type eksplisit.
- Tanpa magic number/string; jadikan konstanta bernama.

---

## 4. Blueprint Folder

Feature-first, bukan type-first. Satu domain memiliki semua lapisannya.

```text
src/
├── client/
│   ├── components/
│   │   ├── common/            # AppButton, AppInput, AppBadge, AppIcon
│   │   └── <domain>/          # OrderCard, OrderForm, OrderStatusBadge
│   ├── composables/           # useOrders, useCheckout, useToast
│   ├── views/                 # OrderListView, OrderDetailView
│   ├── utils/                 # currency.ts, date.ts, string.ts (per kategori)
│   ├── types/                 # tipe khusus UI (props, view models)
│   └── styles/                # token & style
│
├── server/
│   ├── modules/
│   │   └── orders/
│   │       ├── routes.ts      # HTTP: validasi, status code, panggil service
│   │       ├── service.ts     # aturan bisnis, transaksi, otorisasi
│   │       ├── repository.ts  # query DB, tenant-scoped
│   │       ├── schema.ts      # tabel Drizzle
│   │       └── types.ts       # tipe domain internal
│   ├── core/                  # config, db, cache, http, auth, utils lintas domain
│   └── db/                    # seed, migrasi, schema aggregate
│
├── shared/                    # dipakai client & server — tanpa rahasia
│   ├── types/                 # DTO, view model contract
│   ├── validation/            # Zod schema + tipe turunan
│   └── constants/             # enum, kode status, limit
│
└── __tests__/
    ├── unit/                  # mirror struktur src/
    ├── integration/           # DB nyata + rollback
    └── e2e/                   # alur penuh
```

Aturan folder:

- **Jangan** membuat `src/utils/` global sebagai tempat buang. Util tinggal di domain atau `core/utils/` bila benar-benar lintas domain.
- **Jangan** membuat folder baru untuk satu file yang belum jelas domainnya; taruh di domain terdekat, pindahkan saat jelas.
- `shared/` tidak boleh mengimpor `client/` atau `server/`.
- `server/` tidak boleh mengimpor `client/`.
- Modul tidak boleh mengimpor internal modul lain; hanya file publiknya.

---

## 5. Peran Tiap Lapisan

| Lapisan | Boleh | Dilarang |
| :--- | :--- | :--- |
| `routes.ts` | Parse/validasi input, panggil service, map error → HTTP | Query DB, aturan bisnis, format UI |
| `service.ts` | Aturan bisnis, transaksi, otorisasi, panggil repository | Tahu `Request`/`Response`, SQL mentah |
| `repository.ts` | Query Drizzle, filter tenant, pagination | Aturan bisnis, lempar error HTTP |
| `schema.ts` | Definisi tabel, index, constraint | Logika, query |
| `types.ts` | Tipe domain | Implementasi |
| `composable` | State, fetch, cache, error/loading | Markup, akses `document` global |
| `component` | Props, emit, presentasi, aksesibilitas | Fetch langsung, aturan bisnis |
| `view` | Susun komponen + composable, layout halaman | Query DB, logika bisnis |
| `util` | Fungsi murni, satu kategori | State, I/O, dependensi domain |

Contoh pemisahan yang benar:

```ts
// routes.ts
import { createOrderSchema } from '@/shared/validation/order'
import { createOrder } from './service'

export async function handleCreateOrder(ctx: Context) {
  const input = createOrderSchema.parse(await ctx.req.json())
  const order = await createOrder(ctx.get('auth'), input)
  return ctx.json(order, 201)
}
```

```ts
// service.ts
import { db } from '@/server/core/db'
import { orders } from './schema'
import { insertOrder } from './repository'

export async function createOrder(auth: AuthContext, input: CreateOrderInput) {
  const tenantId = auth.tenantId // dari sesi, bukan input
  return db.transaction(async (tx) => insertOrder(tx, { ...input, tenantId }))
}
```

```ts
// repository.ts
import { and, eq } from 'drizzle-orm'
import { orders } from './schema'

export async function insertOrder(tx: Tx, data: NewOrder) {
  const [row] = await tx.insert(orders).values(data).returning()
  return row
}

export async function findOrder(tx: Tx, tenantId: string, id: string) {
  return tx.query.orders.findFirst({ where: and(eq(orders.tenantId, tenantId), eq(orders.id, id)) })
}
```

---

## 6. DRY yang Tepat

DRY bukan "semua yang mirip harus disatukan". DRY adalah **satu sumber untuk satu pengetahuan**.

| Situasi | Tindakan |
| :--- | :--- |
| Aturan bisnis sama di 2 tempat (pajak, diskon, ongkir) | **Ekstrak sekarang** ke fungsi murni + test |
| Format yang sama (rupiah, tanggal, nomor telepon) | **Ekstrak sekarang** ke util per kategori |
| Tipe yang sama ditulis ulang di client & server | **Satu schema**, turunkan tipe (`z.infer`) |
| Konstanta yang sama (status, limit, kode error) | Satu konstanta di `shared/constants` |
| Dua komponen mirip tapi beda peran | Varian/props, bukan salin-tempel |
| Dua fungsi kebetulan mirip bentuknya | Tunggu pemakaian **ketiga** (rule of three) |
| Abstraksi spekulatif "biar fleksibel" | **Jangan** (YAGNI) |

Yang dilarang:

```ts
// ❌ dua implementasi aturan yang sama
const totalA = subtotal + subtotal * 0.11
const totalB = subtotal * 1.11
```

```ts
// ✅ satu sumber
export const PPN_RATE = 0.11
export const applyTax = (amount: number) => amount * (1 + PPN_RATE)
```

Tanda duplikasi yang perlu dicurigai:

- Nama fungsi sama di dua file (dilaporkan `structure:check`).
- Blok `if` panjang yang identik di dua route.
- Dua schema Zod untuk entitas yang sama.
- Dua cara memformat uang/tanggal.
- Dua definisi status order.

---

## 7. Komponen & Composable

- **Komponen presentasi** menerima props, memancarkan event, tidak fetch. Jika butuh data, composable disuntik dari view.
- **Composable** mengurus state, fetch, cache, error, loading, dan membuang resource di `onBeforeUnmount`.
- **View** menyusun. Jika view > 300 baris, hampir pasti ada section yang harus menjadi komponen.
- **Satu komponen, satu peran.** `OrderCard` bukan juga `OrderForm`.
- **Varian, bukan klon.** Tombol hapus = `AppButton variant="danger"`, bukan `DeleteButton`.
- Setiap komponen/halaman baru **wajib** terdaftar di `docs/ui-manifest.json` (lihat [UI Consistency & Memory Law](./ui-consistency-memory.md)).

```vue
<!-- ❌ komponen mengambil data sendiri + format + aturan bisnis -->
<script setup lang="ts">
const orders = await fetch('/api/orders').then((r) => r.json())
const total = orders.reduce((sum, o) => sum + o.total * 1.11, 0)
</script>
```

```vue
<!-- ✅ presentasi murni -->
<script setup lang="ts">
defineProps<{ orders: OrderView[]; total: number }>()
defineEmits<{ select: [id: string] }>()
</script>
```

---

## 8. Impor & Ekspor

- **Tanpa barrel file.** `index.ts` yang hanya re-export dilarang; `structure:check` menggagalkannya.
- **Impor eksplisit** ke file sumber, bukan folder.
- **Ekspor seminimal mungkin.** Helper internal tidak diekspor.
- **Tanpa siklus.** Jika A butuh B dan B butuh A, pindahkan kontrak bersama ke `types.ts` atau `shared/`.
- **Alias konsisten** (`@/` → `src/`) dan tidak mencampur gaya impor.

```ts
// ❌
import { formatRupiah } from '@/client/utils'
// ✅
import { formatRupiah } from '@/client/utils/currency'
```

---

## 9. Test & Struktur

- Unit test mirror struktur: `src/server/modules/orders/service.ts` → `src/__tests__/unit/orders/service.test.ts`.
- Integration/E2E di folder terpisah, memakai test DB dan seed/factory ([Testing Strategy](./testing-strategy.md)).
- Test tidak dihitung dalam budget baris.
- Setiap fungsi murni baru (util, kalkulasi) wajib punya test di perubahan yang sama.
- Bug fix wajib disertai regression test.

---

## 10. Urutan "Sekali Jalan"

Saat membangun fitur, ikuti urutan ini tanpa melompat:

1. **Kontrak** — schema validasi + tipe di `shared/` atau `types.ts`.
2. **Skema DB** — `schema.ts` + index.
3. **Repository** — query murni + filter tenant.
4. **Service** — aturan bisnis + transaksi + otorisasi.
5. **Route** — validasi input + map error.
6. **Composable** — state/fetch/error/loading.
7. **Komponen** — presentasi + state matrix + aksesibilitas.
8. **View** — susun.
9. **Test** — unit untuk aturan, integration untuk alur kritis.
10. **Verifikasi** — `structure:check`, `ui:check`, `env:check`, `typecheck`, `test`, `build`.

Dilarang menulis semuanya di satu file "supaya cepat", lalu berjanji memecah nanti. Refactor yang ditunda = utang yang tidak dibayar.

---

## 11. Penegakan Otomatis

`structure.config.json` mendefinisikan batas dan aturan. `structure:check` memeriksa:

| Pemeriksaan | Tingkat |
| :--- | :--- |
| File melebihi budget baris | Error |
| Barrel file | Error |
| Circular dependency | Error |
| Client impor server, server impor client, shared impor keduanya | Error |
| Deep import ke internal modul lain | Error |
| Terlalu banyak export per file | Warning |
| Util "gudang sampah" (> 8 export) | Warning |
| Nama fungsi sama di beberapa file (kandidat duplikasi) | Warning |

```bash
bun run structure:check            # gate wajib
bun run structure:check --strict   # warning juga menggagalkan (CI ketat)
bun run structure:check --json     # ringkasan untuk agen
```

CI menjalankan `structure:check` setelah typecheck dan sebelum build.

---

## 12. Migrasi Codebase Lama

Jangan big-bang. Lakukan bertahap tanpa menambah utang baru:

1. **Inventaris** file > budget; catat di `docs/progress.md`.
2. **Tetapkan file kanonik** per peran; tandai duplikat.
3. **Strangler**: buat modul baru, alihkan pemakaian sedikit demi sedikit.
4. **Ratchet**: setiap PR menurunkan atau mempertahankan jumlah pelanggaran, tidak menambah.
5. **Hapus** file lama setelah tidak ada pemakaian.
6. Setelah bersih, aktifkan `--strict` di CI.

Aturan: sentuh file lama untuk fitur baru = wajib memecahnya jika melewati budget.

---

## 13. Anti-Pattern

| Anti-pattern | Akibat | Ganti dengan |
| :--- | :--- | :--- |
| God component | Sulit diuji, konflik merge | Komponen kecil + composable |
| `utils.ts` 30 fungsi | Tidak ketemu, duplikasi | Util per kategori |
| Tipe ditulis ulang | Drift client/server | Schema + `z.infer` |
| Route berisi query DB | Tidak bisa diuji, tenant bocor | Repository |
| Service tahu `Request` | Terikat framework | Service murni |
| `index.ts` barrel | Siklus, tree-shaking rusak | Impor eksplisit |
| Duplikasi aturan pajak | Angka berbeda antar halaman | Satu fungsi murni |
| Abstraksi spekulatif | Kompleks tanpa manfaat | YAGNI |
| `catch {}` kosong | Bug senyap | Tangani atau lempar |
| `any` / `@ts-ignore` | Bug lolos compile | Tipe benar |

---

## 14. Checklist Definition of Done

- [ ] File map dibuat sebelum menulis kode.
- [ ] Setiap file punya satu peran yang jelas.
- [ ] Tidak ada file melebihi budget; `structure:check` hijau.
- [ ] Tidak ada barrel, siklus, atau deep import internal.
- [ ] Arah dependensi satu arah (client → shared, server → shared, bukan sebaliknya).
- [ ] Tipe berasal dari schema (tidak ada interface duplikat).
- [ ] Tidak ada util "gudang sampah"; util per kategori + test.
- [ ] Komponen presentasi tidak fetch; logika di composable.
- [ ] Test unit ditambahkan untuk aturan baru; regression test untuk bug fix.
- [ ] Komponen/halaman baru tercatat di `docs/ui-manifest.json`.
- [ ] `typecheck`, `test`, `build`, `structure:check`, `env:check`, `ui:check` lulus.
