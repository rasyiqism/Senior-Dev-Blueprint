# UI Consistency & Memory Law

Masalahnya bukan selera, tapi **memori**. Agen AI memulai sesi tanpa ingat apa yang sudah dibangun, lalu membuat `ButtonPrimary`, `PrimaryButton`, dan `Btn` sekaligus; radius 8px di satu halaman dan 16px di halaman lain; spacing `gap-3` lalu `gap-[13px]`.

Solusinya satu: **manifest UI adalah memori proyek.** Sebelum membangun UI, baca. Sesudah membangun, tulis. Tanpa itu, konsistensi hanya harapan.

Dokumen ini mengikat semua gaya, termasuk `SIG-01`. Ia melengkapi [Open Layout Law](./open-layout-mobile-first.md), [Design System](./design-system.md), dan [Style Library](./style-library.md).

---

## 1. Hukum Inti

1. **Baca manifest sebelum menyentuh UI.** Jika komponen sudah ada, pakai atau kembangkan—jangan buat yang baru.
2. **Tulis manifest di commit yang sama** dengan komponen/halaman baru. Manifest basi = memori bohong.
3. **Token dulu, komponen kedua, halaman terakhir.** Jangan hardcode warna/radius/spacing; jangan membuat komponen baru hanya karena butuh satu variasi.
4. **Varian, bukan klon.** `AppButton variant="danger"` lebih baik daripada `DangerButton`, `RedButton`, `ButtonDelete`.
5. **Satu pekerjaan, satu komponen.** Nama harus menjelaskan peran, bukan warna atau ukuran.
6. **State wajib lengkap.** Setiap komponen interaktif mendefinisikan default, hover, focus-visible, active, disabled, loading (bila async), dan error (bila input).
7. **Konsistensi bisa diperiksa.** Sebelum selesai, jalankan checklist §8 dan `bun run ui:check`.

---

## 2. Lokasi & Bentuk Manifest

Lokasi standar: **`docs/ui-manifest.json`** (dibuat otomatis oleh `init-project.sh`). Satu file, di-commit, dibaca manusia dan agen.

```json
{
  "version": 1,
  "updatedAt": "2026-01-01",
  "design": {
    "style": "SIG-01",
    "styleDoc": "references/signature-taste-warm-amber.md",
    "tokensFile": "src/client/styles/design-system.css",
    "radiusCeiling": 8,
    "container": "1240px"
  },
  "components": [
    {
      "name": "AppButton",
      "file": "src/client/components/common/AppButton.vue",
      "kind": "action",
      "status": "stable",
      "props": ["variant", "size", "loading", "disabled"],
      "variants": ["primary", "accent", "secondary", "ghost", "danger"],
      "states": ["default", "hover", "focus", "active", "disabled", "loading"]
    }
  ],
  "patterns": [],
  "pages": [],
  "decisions": [],
  "deprecated": []
}
```

Field wajib:

| Field | Isi |
| :--- | :--- |
| `version` | Versi skema manifest. |
| `updatedAt` | Tanggal update terakhir (`YYYY-MM-DD`). |
| `design` | Style aktif, file token, radius ceiling, container. |
| `components[]` | `name`, `file`, `kind`, `status`, `variants`, `states`. |
| `patterns[]` | Pola layout berulang (hairline list, KPI rail, dark CTA). |
| `pages[]` | `route`, `file`, `style`, `sections`. |
| `decisions[]` | Keputusan UI penting + alasan. |
| `deprecated[]` | Komponen yang diganti, dengan penggantinya. |

Status komponen: `draft` → `stable` → `deprecated`.

---

## 3. Alur Kerja Wajib (Session Protocol)

### Sebelum menulis UI

1. Baca `docs/ui-manifest.json`.
2. Baca style aktif (`design.style`) dan token (`design.tokensFile`).
3. Cari komponen yang cocok: nama, peran, varian, state.
4. Jika ada → **pakai atau tambah varian**.
5. Jika tidak ada → cek apakah bisa disusun dari primitif yang ada.
6. Baru buat komponen baru, lalu **daftarkan**.

### Sesudah menulis UI

1. Tambahkan/perbarui entri komponen: file, props, varian, state.
2. Tambahkan halaman baru ke `pages` dengan section-nya.
3. Catat keputusan penting di `decisions` (mis. "KPI memakai hairline rail, bukan kartu").
4. Tandai komponen lama `deprecated` + penggantinya; jangan hapus diam-diam.
5. Update `updatedAt`.
6. Jalankan `bun run ui:check`.

**Definition of Done UI:** komponen/halaman baru tanpa entri manifest dianggap belum selesai.

---

## 4. Reuse Before Create

Urutan keputusan:

```text
Butuh UI baru?
├─ Ada komponen persis?              → pakai
├─ Ada komponen dengan peran sama?   → tambah varian/prop
├─ Bisa disusun dari primitif?       → susun, jangan buat primitif baru
├─ Hanya beda warna/ukuran?          → varian, bukan komponen baru
└─ Benar-benar peran baru?           → buat + daftarkan + jelaskan di decisions
```

Contoh:
- Butuh tombol hapus → `AppButton variant="danger"`, bukan `DeleteButton`.
- Butuh kartu produk dan kartu artikel → satu `AppCard` dengan slot + `variant`, bukan dua komponen duplikat.
- Butuh badge status → `AppBadge tone="success|warning|danger|info"`.

---

## 5. Token, Bukan Angka Acak

Dilarang di komponen/halaman:

```html
<!-- ❌ -->
<div class="rounded-[13px] p-[18px] text-[#d97706]">
```

Wajib:

```html
<!-- ✅ -->
<div class="rounded-lg p-4 text-brand">
```

Aturan:
- Warna hanya dari token semantik (`bg-surface`, `text-secondary`, `border-subtle`, `text-brand`).
- Radius hanya dari skala style (`rounded-sm|md|lg|xl`); jangan mengarang `rounded-[13px]`.
- Spacing hanya kelipatan 4/8px; jangan `p-[18px]`, `gap-[13px]`.
- Shadow hanya dari skala (`shadow-xs|sm|md|lg`).
- Motion hanya dari skala durasi/easing style.
- Pengecualian (mis. tinggi header 60px) harus menjadi token, bukan angka liar yang diulang.

---

## 6. Konvensi Nama

| Jenis | Pola | Contoh |
| :--- | :--- | :--- |
| Primitif | `App<Role>` | `AppButton`, `AppInput`, `AppBadge` |
| Domain | `<Domain><Role>` | `OrderSummaryCard`, `ProductGallery` |
| Layout | `<Area><Role>` | `DashboardHeader`, `CheckoutSidebar` |
| Halaman | `<Domain><Page>View` | `OrderListView`, `ProductDetailView` |
| Composable | `use<Thing>` | `useOrderCheckout` |
| Pola | kebab-case deskriptif | `hairline-list`, `kpi-rail` |

Dilarang: nama berdasarkan warna (`RedButton`), angka (`Card2`), atau versi (`ButtonNew`). Gunakan `deprecated` untuk mengganti, bukan menumpuk nama.

---

## 7. State Matrix

Setiap komponen interaktif wajib punya state yang eksplisit:

| State | Wajib untuk |
| :--- | :--- |
| default | semua |
| hover | pointer device |
| focus-visible | semua yang bisa difokus |
| active/pressed | tombol, sel, tab |
| disabled | aksi yang bisa tidak tersedia |
| loading | aksi async (tombol submit, muat data) |
| error | input, form, panel data |
| empty | list, tabel, pencarian |
| selected/current | nav, tab, filter, opsi |

Komponen tanpa state = komponen setengah jadi. Jangan hanya mengandalkan warna; sertakan teks/ikon.

---

## 8. Audit Konsistensi

Jalankan sebelum menyatakan selesai:

```bash
bun run ui:check                 # validasi manifest + file
bun run ui:check --json          # ringkasan untuk agen
```

Audit manual:

- [ ] Komponen baru sudah ada di manifest, atau memakai yang sudah ada.
- [ ] Tidak ada dua komponen dengan peran sama.
- [ ] Tidak ada hex/arbitrary value di `class`.
- [ ] Radius, spacing, shadow, motion mengikuti skala style.
- [ ] State matrix lengkap; focus-visible terlihat; disabled jelas.
- [ ] Halaman baru tercatat dengan section-nya.
- [ ] Komponen lama yang diganti ditandai `deprecated`.
- [ ] `updatedAt` diperbarui.

Heuristik cepat (opsional, di luar `ui:check`):

```bash
# hex di atribut class
rg -n 'class="[^"]*#[0-9a-fA-F]{3,8}' src/client
# arbitrary radius/spacing/teks
rg -n 'class="[^"]*(rounded|p|m|gap|text)-\[' src/client
```

---

## 9. Menangani UI Lama yang Tidak Konsisten

Jangan big-bang rewrite. Lakukan bertahap:

1. **Inventaris**: masukkan komponen lama ke manifest dengan status `draft` dan catat penyimpangannya.
2. **Pilih sumber kebenaran**: tentukan komponen kanonik per peran.
3. **Alihkan pemakaian** ke komponen kanonik; tandai yang lama `deprecated` + pengganti.
4. **Perbaiki token** di halaman yang disentuh; jangan menambah penyimpangan baru.
5. **Hapus** hanya setelah tidak ada pemakaian dan tercatat di `deprecated`.

Aturan: setiap PR yang menyentuh UI wajib mengurangi atau mempertahankan jumlah penyimpangan—tidak menambah.

---

## 10. Konflik Antar Aturan

Urutan prioritas saat aturan bertabrakan:

1. **Aksesibilitas & keamanan** (kontras, target 44px, tidak ada hover-only).
2. **Hukum layout** ([Open Layout](./open-layout-mobile-first.md): anti-box, full-edge mobile).
3. **Manifest & token** (komponen/token yang sudah ada).
4. **Style aktif** (SIG-01 atau gaya lain).
5. **Preferensi halaman** (permintaan spesifik satu halaman).

Jika halaman butuh penyimpangan, catat di `decisions` dan jelaskan alasannya. Penyimpangan tanpa catatan = drift.

---

## 11. Anti-Pattern

- Membuat komponen baru tanpa mengecek manifest.
- Menyalin markup tombol/kartu ke halaman alih-alih memakai komponen.
- Dua nama untuk satu peran (`PrimaryButton` + `ButtonPrimary`).
- Warna/radius/spacing hardcode agar "kelihatan pas".
- Menambah `!important` untuk menimpa style, bukan memperbaiki varian.
- Menghapus komponen tanpa menandai `deprecated`.
- Manifest diperbarui "nanti" (tidak pernah).
- Halaman baru tanpa entri `pages`.
- Menganggap UI selesai hanya karena terlihat benar di satu state.

---

## 12. Checklist

- [ ] `docs/ui-manifest.json` dibaca sebelum membangun UI.
- [ ] Komponen yang sudah ada dipakai/dikembangkan, bukan diduplikasi.
- [ ] Komponen baru punya entri manifest (file, props, varian, state).
- [ ] Halaman baru tercatat di `pages` dengan section.
- [ ] Tidak ada hex/arbitrary value di `class`.
- [ ] State matrix lengkap dan terlihat.
- [ ] Komponen lama yang diganti ditandai `deprecated`.
- [ ] `updatedAt` diperbarui; `bun run ui:check` lulus.
- [ ] Keputusan penyimpangan dicatat di `decisions`.
