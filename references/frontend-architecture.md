# Frontend Architecture: State Ownership, Composable Contract, Error Boundary & Form Patterns

Frontend yang rusak jarang rusak karena CSS. Ia rusak karena empat hal yang tidak terlihat di screenshot:

1. **State bercabang** — data yang sama hidup di `ref` komponen, di composable, dan di cache; setelah mutasi, satu salinan berubah dan yang lain basi.
2. **Composable tanpa kontrak** — composable mengembalikan apa saja, memanggil `window`, tidak pernah membatalkan request, dan hanya bisa dipakai di satu tempat.
3. **Error ditelan** — `catch {}` kosong, atau promise rejection yang membuat layar putih tanpa jejak.
4. **Form setengah jadi** — validasi hanya di klien, tombol bisa diklik dua kali, error tidak menempel di field yang salah.

Dokumen ini menetapkan siapa memiliki state apa, bentuk kontrak composable, lapisan penangkap error, dan pola form yang tahan submit ganda. Ia melengkapi [Codebase Structure & Modularity Law](./codebase-structure-modularity.md) §7, [Architecture & Patterns](./architecture-patterns.md) §6, [Testing Strategy](./testing-strategy.md), dan [UI Consistency & Memory Law](./ui-consistency-memory.md).

---

## 1. Hukum Inti

1. **Satu sumber kebenaran per data.** Setiap potong state punya tepat satu pemilik. Salinan kedua hanya boleh ada sebagai `computed`, bukan `ref` yang disinkron manual.
2. **State sedekat mungkin dengan pemakainya.** Naikkan ke induk hanya saat ada dua konsumen nyata. Jangan jadikan global karena "mungkin nanti dipakai".
3. **Server state ≠ UI state.** Data dari API diurus lapisan query (composable/`useX`); pilihan tab, filter sementara, dan `isOpen` tidak boleh menumpang di objek yang sama.
4. **URL adalah state untuk hal yang harus bisa dibagikan.** Filter, pagination, tab, dan pencarian yang bertahan saat reload hidup di query string, bukan `ref` yang hilang.
5. **Derive, jangan duplikasi.** `total`, `filteredItems`, `isValid`, `hasChanges` dihitung dengan `computed` dari sumbernya.
6. **Composable adalah API.** Punya bentuk kembalian tetap, input eksplisit, dan cleanup. Kalau tidak bisa dites tanpa mount komponen penuh, kontraknya belum selesai.
7. **Error tidak boleh hilang.** Setiap `catch` menangani, memetakan, atau melempar ulang. Tidak ada `catch {}` kosong.
8. **Server adalah hakim validasi.** Klien hanya memberi umpan balik cepat; aturan yang sama tetap dijalankan di server.
9. **Form punya state machine, bukan boolean berserakan.** `idle → submitting → success | error` dengan guard submit tunggal.
10. **Semua state punya jalur keluar.** Loading, empty, error, unauthorized, dan sukses harus punya tampilan; bukan hanya happy path.

---

## 2. Peta Kepemilikan State

Sebelum menulis komponen, tentukan tiap potong state masuk kategori mana. Tabel ini wajib diisi di file map ([Codebase Structure & Modularity Law](./codebase-structure-modularity.md) §2) untuk fitur yang punya data.

| Jenis state | Contoh | Pemilik | Umur | Sumber |
| :--- | :--- | :--- | :--- | :--- |
| **Server state** | daftar order, detail produk, profil | composable query (`useOrders`) | selama komponen hidup + cache | API |
| **URL state** | `?page=2&status=paid&q=budi`, tab aktif | router / query string | bertahan saat reload & share | URL |
| **Form state** | draft nama, email, catatan | komponen form (lokal) | sampai submit/batal | input pengguna |
| **Ephemeral UI** | `isOpen`, `hoveredId`, `activeIndex` | komponen terdekat | selama interaksi | interaksi |
| **Global app state** | sesi user, tema, locale, toast | store aplikasi | sepanjang sesi | server/bootstrap |
| **Derived** | `total`, `filteredOrders`, `isDirty`, `canSubmit` | `computed` dari pemilik di atas | dihitung ulang | turunan |

Aturan penempatan:

- **Jangan** menaruh data server ke `ref` lokal lalu menyinkronkan dengan `watch` — itu membuat dua kebenaran dan bug urutan update.
- **Jangan** menjadikan `isOpen` atau index hover sebagai global state.
- **Jangan** menyimpan sesi user di `localStorage` bila cookie `__Host-` sudah dipakai ([Auth, RBAC & Session](./auth-rbac-session.md)).
- **Jangan** menyimpan filter di store bila ia harus bisa dishare lewat link; pakai URL.
- State global hanya untuk hal yang benar-benar lintas halaman dan berumur sesi: identitas, tema, locale, antrean toast.

### 2.1 Alur data satu arah

```text
API → composable (server state + cache) → view (pilih & susun) → komponen (props in, emit out)
                                              │
                                              └─ URL state (router) ── filter/pagination
```

Komponen **tidak** memanggil `fetch`. View mengoper data dan handler. Aksi pengguna mengalir naik lewat `emit`, lalu view memanggil composable, lalu composable memperbarui cache dan/atau URL.

---

## 3. Server State vs UI State

### 3.1 Aturan

- Server state dipegang **satu** composable per domain. Dua komponen yang butuh data sama memakai composable yang sama (dengan cache key sama), bukan dua `fetch` paralel.
- Setelah mutasi, tentukan **satu** strategi secara eksplisit: `invalidate` (refetch), `optimistic update` + rollback saat gagal, atau patch lokal yang terverifikasi. Jangan biarkan UI menampilkan data usang.
- Data turunan dihitung, bukan disimpan.
- Loading/error adalah state turunan dari request, bukan variabel yang di-`false`-kan manual di banyak tempat.

```ts
// ❌ dua sumber kebenaran: salinan lokal yang harus disinkron manual
const orders = ref<OrderView[]>([])
const total = ref(0)
watch(orders, (v) => { total.value = v.reduce((s, o) => s + o.amount, 0) })

// ✅ satu sumber, sisanya turunan
const { data: orders } = useOrders()
const total = computed(() => orders.value.reduce((s, o) => s + o.amount, 0))
```

```ts
// ❌ salinan server state yang basi setelah mutasi
const local = ref(order)
async function rename(name: string) {
  await api.patch(`/orders/${order.id}`, { name })
  local.value.name = name        // cache & daftar tidak ikut berubah
}
```

### 3.2 Mutasi & konsistensi

| Situasi | Strategi | Catatan |
| :--- | :--- | :--- |
| Aksi cepat, dampak kecil (toggle, rename) | optimistic + rollback saat gagal | Kembalikan snapshot sebelum mutasi |
| Angka uang, stok, status pesanan | **tanpa** optimistic; tunggu respons server | Server otoritatif; UI menampilkan `pending` |
| Daftar yang baru dibuat | invalidate setelah sukses | Jangan menebak bentuk baris baru |
| Detail yang baru diubah | patch dari respons server | Respons = kebenaran terbaru |
| Data lintas pengguna/tab | refetch saat fokus kembali | Stale window eksplisit |

Setiap optimistic update wajib punya **rollback deterministik** dan pesan gagal yang menyebut apa yang dibatalkan. Optimistic tanpa rollback = data palsu di layar.

---

## 4. Kontrak Composable

Composable adalah unit logika frontend yang bisa dites dan dipakai ulang. Bentuknya bukan selera; ia kontrak.

### 4.1 Bentuk wajib

```ts
// src/client/composables/useOrders.ts
import { computed, readonly, ref, toValue, watch, onScopeDispose, type MaybeRefOrGetter, type Ref, type ComputedRef } from 'vue'
import { listOrders, type OrderQuery, type OrderView } from '@/client/api/orders'

export interface UseOrders {
  data: Readonly<Ref<OrderView[]>>
  error: Readonly<Ref<string | null>>
  isLoading: Readonly<Ref<boolean>>
  isEmpty: ComputedRef<boolean>
  refresh: () => Promise<void>
}

export function useOrders(query: MaybeRefOrGetter<OrderQuery>): UseOrders {
  const data = ref<OrderView[]>([])
  const error = ref<string | null>(null)
  const isLoading = ref(false)
  let controller: AbortController | null = null

  async function load() {
    controller?.abort()                 // request lama tidak boleh menimpa yang baru
    controller = new AbortController()
    isLoading.value = true
    error.value = null
    try {
      data.value = await listOrders(toValue(query), { signal: controller.signal })
    } catch (e) {
      if (isAbortError(e)) return        // abort bukan kegagalan
      error.value = toUserMessage(e)     // pesan aman, bukan stack trace
    } finally {
      isLoading.value = false
    }
  }

  watch(() => toValue(query), load, { immediate: true })
  onScopeDispose(() => controller?.abort())

  return {
    data: readonly(data) as Readonly<Ref<OrderView[]>>,
    error: readonly(error) as Readonly<Ref<string | null>>,
    isLoading: readonly(isLoading) as Readonly<Ref<boolean>>,
    isEmpty: computed(() => !isLoading.value && data.value.length === 0),
    refresh: load,
  }
}
```

### 4.2 Butir kontrak

| Butir | Aturan |
| :--- | :--- |
| **Nama** | `use<Domain>` — `useOrders`, `useCheckout`, `useOrderForm` |
| **Input** | Eksplisit: ref/getter/objek bernama. **Tidak** membaca route/global diam-diam |
| **Return** | Objek bernama (`{ data, error, isLoading, refresh }`), **bukan** tuple posisional |
| **Mutabilitas** | State keluar sebagai `readonly`; perubahan lewat fungsi yang disediakan |
| **Error** | String pesan aman untuk UI + error mentah untuk log; jangan lempar ke template |
| **Cleanup** | `onScopeDispose` untuk abort, listener, interval, observer, socket |
| **Lingkungan** | Tanpa `window`/`document`/`localStorage` langsung; lewat util atau adapter |
| **Ukuran** | ≤ 200 baris, satu domain state |
| **Test** | Bisa dites dengan `effectScope`/`mount` tanpa jaringan nyata |

### 4.3 Composable, store, atau util?

| Kebutuhan | Pilih | Alasan |
| :--- | :--- | :--- |
| Data server + loading/error | composable query | Siklus hidup mengikuti scope |
| Draft form + validasi | composable form atau lokal komponen | Tidak perlu global |
| Sesi, tema, locale, toast | store | Lintas halaman, umur sesi |
| Fungsi murni (format, kalkulasi) | util | Tanpa state, mudah dites |
| State yang harus dishare lewat link | URL state | Bisa di-bookmark & di-reload |

### 4.4 Larangan

- ❌ Composable yang mengembalikan `ref` internal yang bisa dimutasi pemanggil tanpa aturan.
- ❌ Composable yang mengimpor komponen atau menyentuh markup.
- ❌ Composable yang memakai `useRoute()`/`useToast()` tanpa dideklarasikan sebagai dependensi di signature atau di dalam scope yang jelas.
- ❌ Menaruh aturan bisnis (pajak, diskon, status) di composable UI — itu milik `shared/` agar sama dengan server.
- ❌ Composable "dewa" yang mengurus order, checkout, dan pembayaran sekaligus.

### 4.5 Granularitas komponen: pecah karena peran, bukan karena baris

| Sinyal | Tindakan |
| :--- | :--- |
| Satu komponen punya >1 alasan berubah (data + filter + form + modal) | Pecah per peran: container data, panel filter, form, dialog |
| Props menembus >2 level hanya untuk diteruskan | Angkat state ke view, atau pakai `provide/inject`/composable; jangan jadikan prop drilling arsitektur |
| Blok JSX/template yang sama dipakai di 3 tempat dengan perilaku identik | Ekstrak komponen presentasi; beri nama domain, bukan `BaseThing` |
| Dua komponen mirip tapi mewakili konsep berbeda | Biarkan terpisah; ekstrak hanya pengetahuan yang benar-benar sama (Rule of Three) |
| Komponen presentasi mulai memanggil `fetch`, router, atau store | Kembalikan ke presentasi murni; data masuk lewat props/composable |
| Satu file melewati budget baris | Pecah berdasarkan tanggung jawab, bukan memotong sembarang blok |

Aturan: **komponen kecil bukan tujuan; kohesi yang tujuan.** Over-abstraction (wrapper generik untuk satu pemakaian, `Base*` serba bisa, slot bersarang tanpa kebutuhan) sama merusaknya dengan file 800 baris.

---

## 5. Error Boundary

Error boundary adalah jaring pengaman **terakhir**, bukan pengganti penanganan error. Urutannya: tangani di tempat kejadian → jika tidak bisa, naikkan → boundary menampilkan fallback yang jujur dan bisa dipulihkan.

### 5.1 Lapisan

| Lapisan | Cakupan | Fallback | Wajib? |
| :--- | :--- | :--- | :--- |
| **Root boundary** | seluruh app | layar error + tombol muat ulang | Ya |
| **Route boundary** | satu halaman | pesan + tombol coba lagi/kembali | Ya untuk halaman berisiko |
| **Feature boundary** | satu panel/widget | panel gagal, sisa halaman tetap hidup | Untuk widget mandiri |
| **Form boundary** | form panjang | draft dipertahankan + error terlihat | Disarankan |

Aturan: **kegagalan satu widget tidak boleh mematikan halaman**. Boundary dipasang mengelilingi bagian yang bisa gagal sendiri (grafik, editor, panel pembayaran).

### 5.2 Implementasi Vue 3

```vue
<!-- src/client/components/common/AppErrorBoundary.vue -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'
import { reportError } from '@/client/utils/error-reporter'

const props = defineProps<{ title?: string; compact?: boolean }>()
const emit = defineEmits<{ retry: [] }>()
const failure = ref<Error | null>(null)

onErrorCaptured((error, _instance, info) => {
  failure.value = error
  reportError(error, { boundary: 'AppErrorBoundary', info })  // kirim ke observability
  return false            // hentikan propagasi: sudah ditangani di sini
})

function retry() {
  failure.value = null
  emit('retry')
}
</script>

<template>
  <div v-if="failure" role="alert" class="flex flex-col gap-3 p-6">
    <p class="text-sm font-medium">{{ props.title ?? 'Bagian ini gagal dimuat.' }}</p>
    <p class="text-sm text-neutral-600 dark:text-neutral-400">
      Data Anda aman. Coba muat ulang bagian ini.
    </p>
    <button type="button" class="self-start text-sm underline" @click="retry">Coba lagi</button>
  </div>
  <slot v-else />
</template>
```

Pemakaian:

```vue
<AppErrorBoundary title="Ringkasan penjualan gagal dimuat" @retry="refresh">
  <SalesSummary :data="summary" />
</AppErrorBoundary>
```

### 5.3 Yang tidak ditangkap `onErrorCaptured`

`onErrorCaptured` **tidak** menangkap error di callback async (promise yang tidak di-`await`, `setTimeout`, event handler yang melempar setelah await). Untuk itu:

1. Semua `await` di dalam handler dibungkus `try/catch` dan diubah menjadi state error yang tampil.
2. Request lewat composable yang sudah punya `error` — jangan biarkan rejection lepas.
3. Handler global terakhir: `app.config.errorHandler` dan `window.addEventListener('unhandledrejection')` untuk **melaporkan**, bukan untuk menyembunyikan.
4. Chunk gagal dimuat (deploy baru saat tab lama terbuka): deteksi `Failed to fetch dynamically imported module`, tampilkan "Versi baru tersedia" + tombol reload sekali klik.

```ts
// main.ts — pelaporan global, bukan penelan error
app.config.errorHandler = (error, _instance, info) => {
  reportError(error, { info, scope: 'vue' })
}
window.addEventListener('unhandledrejection', (event) => {
  reportError(event.reason, { scope: 'promise' })
})
```

### 5.4 Aturan fallback

- Fallback **jujur**: sebut apa yang gagal, jangan tampilkan data palsu/placeholder yang terlihat nyata.
- Fallback **bisa dipulihkan**: minimal satu aksi (coba lagi, kembali, muat ulang).
- Fallback **tidak membocorkan** stack trace, query SQL, atau path internal; detail masuk log dengan `requestId` ([Observability](./observability.md)).
- Fallback menghormati `role="alert"` dan fokus agar pembaca layar tahu ada kegagalan.
- ❌ `catch {}` kosong, ❌ `catch { /* ignore */ }`, ❌ fallback diam ke data demo ([Seed-First Data Law](./seed-first-law.md)).

---

## 6. Pola Form & Validasi

### 6.1 Satu schema, dua sisi

Schema Zod di `shared/validation/` adalah kontrak. Tipe diturunkan, bukan ditulis ulang. Server memvalidasi ulang dengan schema yang sama.

```ts
// src/shared/validation/order.ts
import { z } from 'zod'

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80, 'Nama terlalu panjang'),
  email: z.string().trim().email('Format email tidak valid'),
  quantity: z.coerce.number().int().min(1, 'Minimal 1').max(99, 'Maksimal 99'),
  note: z.string().trim().max(500, 'Catatan maksimal 500 karakter').optional(),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
```

```ts
// src/server/modules/orders/routes.ts — server tetap hakim
const input = createOrderSchema.parse(await c.req.json())
```

Aturan:

- Pesan error ditulis sekali di schema, dipakai klien & server.
- Dilarang validasi ganda dengan regex/`if` manual yang bisa menyimpang dari schema.
- Transformasi input (`trim`, `coerce`) ada di schema, bukan tersebar di handler.
- Teks pesan tampilan diambil dari i18n ([Modular i18n](./modular-i18n.md)); schema memakai key/pesan default.

### 6.2 Kapan memvalidasi

| Momen | Perilaku |
| :--- | :--- |
| Mengetik | Tidak menampilkan error; boleh menghitung `isValid` untuk tombol |
| Blur field | Validasi field itu saja, tampilkan error |
| Submit | Validasi seluruh form, fokus ke field invalid pertama |
| Respons server | Petakan error per field ke field yang sama; sisanya jadi banner |
| Setelah sukses | Reset atau arahkan; jangan biarkan tombol bisa diklik lagi |

### 6.3 State machine form

```text
idle ──submit──> submitting ──ok──> success
                    │
                    └──fail──> error (field errors / banner) ──edit──> idle
```

Yang wajib ada:

- `isSubmitting` untuk menonaktifkan tombol dan menampilkan progress.
- **Guard submit tunggal**: cek `isSubmitting` di awal handler; tombol `type="submit"` dinonaktifkan saat proses.
- Nilai form **dipertahankan** saat gagal (jangan reset; pengguna tidak boleh mengetik ulang).
- `isDirty` untuk peringatan meninggalkan halaman dengan draft belum tersimpan.
- Idempotency key untuk mutasi berisiko (lihat [Architecture & Patterns](./architecture-patterns.md)) agar retry tidak menggandakan transaksi.

```ts
// src/client/composables/useOrderForm.ts
import { computed, ref } from 'vue'
import { createOrderSchema, type CreateOrderInput } from '@/shared/validation/order'
import { createOrder } from '@/client/api/orders'
import { toFieldErrors } from '@/client/utils/validation'

export function useOrderForm(initial: Partial<CreateOrderInput> = {}) {
  const values = ref<Partial<CreateOrderInput>>({ ...initial })
  const fieldErrors = ref<Record<string, string>>({})
  const banner = ref<string | null>(null)
  const isSubmitting = ref(false)
  const isDirty = ref(false)

  const canSubmit = computed(() => !isSubmitting.value && createOrderSchema.safeParse(values.value).success)

  async function submit(): Promise<boolean> {
    if (isSubmitting.value) return false        // guard klik ganda
    fieldErrors.value = {}
    banner.value = null

    const parsed = createOrderSchema.safeParse(values.value)
    if (!parsed.success) {
      fieldErrors.value = toFieldErrors(parsed.error)
      return false
    }

    isSubmitting.value = true
    try {
      await createOrder(parsed.data)
      isDirty.value = false
      return true
    } catch (error) {
      const mapped = toFieldErrors(error)
      fieldErrors.value = mapped.fields
      banner.value = mapped.message ?? 'Pesanan gagal disimpan. Coba lagi.'
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  return { values, fieldErrors, banner, isSubmitting, isDirty, canSubmit, submit }
}
```

### 6.4 Tampilan field

```vue
<template>
  <form novalidate @submit.prevent="submit">
    <div v-if="banner" role="alert" class="text-sm text-rose-600">{{ banner }}</div>

    <label for="customer-name" class="text-sm font-medium">Nama</label>
    <input
      id="customer-name"
      v-model="values.customerName"
      :aria-invalid="Boolean(fieldErrors.customerName)"
      :aria-describedby="fieldErrors.customerName ? 'customer-name-error' : undefined"
      autocomplete="name"
    />
    <p v-if="fieldErrors.customerName" id="customer-name-error" class="text-sm text-rose-600">
      {{ fieldErrors.customerName }}
    </p>

    <button type="submit" :disabled="!canSubmit">
      {{ isSubmitting ? 'Menyimpan…' : 'Simpan' }}
    </button>
  </form>
</template>
```

Aturan tampilan:

- `label` terhubung via `for`/`id`; jangan hanya placeholder.
- Error memakai `aria-invalid` + `aria-describedby`, bukan warna saja.
- Error **di samping field yang salah**, bukan hanya toast.
- Field yang sedang submit `disabled` atau `aria-busy`, tetapi **jangan** hilangkan nilai.
- Tombol submit menampilkan progres dan tidak bisa diklik dua kali.
- `autocomplete` dan `inputmode` diisi agar mobile & password manager bekerja.
- Enter mengirim form; `Esc` menutup dialog; fokus pindah ke field invalid pertama saat submit gagal.
- ❌ Jangan memblokir paste.

### 6.5 Larangan form

| Larangan | Akibat |
| :--- | :--- |
| Validasi hanya di klien | Data kotor masuk DB |
| `alert()` untuk error | Tidak bisa diakses, tidak kontekstual |
| Reset form saat gagal | Pengguna mengetik ulang |
| Tombol aktif selama submit | Duplikasi pesanan/pembayaran |
| Error global tanpa penunjuk field | Pengguna menebak |
| Menyembunyikan error server sebagai "Terjadi kesalahan" | Tidak solutif |
| Validasi ulang berbeda antara klien & server | Data lolos salah satu sisi |

---

## 7. Menyusun Halaman

Urutan penulisan yang mencegah refactor belakangan:

1. **Kontrak** — schema Zod + tipe turunan di `shared/validation/`.
2. **Composable query** — `useOrders` dengan `data/error/isLoading/refresh` + cleanup.
3. **Composable form** (bila ada input) — nilai, error per field, `isSubmitting`, guard.
4. **Komponen presentasi** — props masuk, `emit` keluar, state matrix lengkap, tanpa `fetch`.
5. **View** — pilih data dari composable, hubungkan URL state, susun section, pasang boundary.
6. **Test** — composable form (validasi & submit ganda), mapper error, boundary fallback; E2E untuk alur kritis.

State matrix minimum untuk setiap komponen data:

| State | Wajib tampil |
| :--- | :--- |
| loading | skeleton sesuai aspek rasio (anti-CLS) |
| empty | pesan + aksi membuat |
| error | pesan solutif + coba lagi |
| unauthorized | arahkan ke login / pesan izin |
| success | data |

---

## 8. Performa Klien: Waterfall, Lazy Loading, Re-render

Performa klien bukan soal "pakai framework cepat", tapi soal urutan request dan jumlah kerja render yang benar-benar dilakukan.

### 8.1 Anti request waterfall

```text
❌ mount → fetch user → baru fetch orders → baru fetch order detail → render
✅ route memasang semua query independen bersamaan → render sekali saat data siap
```

- **Paralelkan yang independen** (`Promise.all` / beberapa composable sekaligus), jangan merangkai `await` berurutan untuk data yang tidak saling bergantung.
- **Jangan fetch di setiap komponen anak.** Satu view menyiapkan data, anak menerima props; dua komponen dengan data sama berbagi satu composable/cache key.
- **Prefetch saat intent** (hover/focus/viewport) untuk halaman berikutnya, dan batalkan request lama saat filter berubah.
- **Server state yang sudah ada di cache jangan difetch ulang** hanya karena komponen di-mount ulang.
- Untuk data yang benar-benar berantai (detail bergantung id hasil list), tampilkan shell/skeleton untuk langkah kedua, bukan layar kosong.

### 8.2 Lazy loading yang disengaja

- Rute berat, editor, chart, PDF viewer, dan modul admin dimuat dengan `defineAsyncComponent`/dynamic `import()`.
- Lazy-load berdasarkan **rute atau interaksi**, bukan karena "biar bundle kecil" lalu membuat waterfall baru saat halaman dibuka.
- Sediakan fallback yang menempati ruang sama (anti-CLS); jangan lazy-load komponen di atas lipatan yang membuat LCP menunggu JS.
- Ukur: initial JS publik ≤ 100 KB gzip (target skill ini); dependency baru harus membawa alasan ukuran.

### 8.3 Re-render yang tidak perlu

- `computed` untuk turunan; jangan hitung ulang di template dengan function yang membuat objek/array baru setiap render.
- `shallowRef`/`markRaw` untuk objek besar yang tidak dimutasi dalam-dalam (chart instance, map, editor).
- Jangan `watch` objek besar dengan `deep: true` bila hanya butuh satu field.
- Props dan callback stabil; jangan membuat array/objek inline sebagai prop ke list besar tanpa kebutuhan.
- List panjang: key unik stabil, virtualisasi bila ratusan baris, dan jangan render seluruh data sebelum pagination.
- Animasi hanya `transform`/`opacity`; ukur dengan Performance panel sebelum mengklaim "cepat".

---

## 9. Anti-Pattern

| Anti-pattern | Akibat | Ganti dengan |
| :--- | :--- | :--- |
| Salinan server state di `ref` + `watch` sinkron | Data basi, loop update | `computed` + satu composable |
| Composable mengembalikan tuple posisional | Pemanggil rapuh | Objek bernama |
| `fetch` di dalam komponen | Duplikasi request, sulit dites | Composable dari view |
| `catch {}` kosong | Bug senyap, layar putih | Tangani / naikkan / laporkan |
| Boundary sebagai pengganti `try/catch` | Async error lolos | Tangani di sumber + boundary |
| Validasi klien saja | Data kotor di DB | Schema bersama di server |
| `isSubmitting` tanpa guard | Double submit | Cek di awal handler + disable |
| Filter disimpan di store | Tidak bisa dishare | URL state |
| Error hanya toast | Hilang, tidak kontekstual | Error per field + banner |
| Data demo sebagai fallback error | Menyesatkan | Empty/error state nyata |

---

## 10. Checklist Definition of Done

- [ ] Setiap state punya satu pemilik yang jelas; tidak ada salinan yang disinkron manual.
- [ ] Data turunan memakai `computed`, bukan `ref` yang di-update di beberapa tempat.
- [ ] Filter/pagination/tab yang harus dishare berada di URL.
- [ ] Server state diurus satu composable per domain; komponen tidak memanggil `fetch`.
- [ ] Composable mengembalikan objek bernama, state `readonly`, dan membersihkan abort/listener di `onScopeDispose`.
- [ ] Request lama dibatalkan saat input berubah; abort bukan error yang ditampilkan.
- [ ] Strategi mutasi (invalidate / optimistic + rollback / patch) dipilih eksplisit dan diuji.
- [ ] Root/route/feature error boundary terpasang; fallback jujur, bisa dipulihkan, tanpa detail internal.
- [ ] Async error dibungkus `try/catch` menuju state error; `unhandledrejection` dilaporkan.
- [ ] Form memakai schema bersama; server memvalidasi ulang dengan schema yang sama.
- [ ] Field punya `label`, `aria-invalid`, `aria-describedby`; fokus pindah ke error pertama.
- [ ] Tombol submit punya `isSubmitting` + guard klik ganda; nilai dipertahankan saat gagal.
- [ ] Mutasi berisiko memakai idempotency key.
- [ ] State matrix (loading/empty/error/unauthorized/success) lengkap dan terlihat.
- [ ] Request independen berjalan paralel; tidak ada waterfall berantai tanpa alasan; request lama dibatalkan saat filter berubah.
- [ ] Modul berat di-lazy-load per rute/interaksi; fallback memakai ruang yang sama (anti-CLS).
- [ ] Tidak ada re-render mahal akibat objek/array baru di template, `deep: true` yang tak perlu, atau list tanpa key stabil.
- [ ] Komponen dipecah karena peran/kohesi, bukan karena baris; tidak ada prop drilling >2 level atau wrapper generik sekali pakai.
- [ ] Komponen/halaman baru tercatat di `docs/ui-manifest.json`; `bun run ui:check` hijau.
- [ ] Test composable form (validasi, submit ganda, error mapping) dan boundary fallback lulus.
