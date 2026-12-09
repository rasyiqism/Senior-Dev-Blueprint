# Open Layout & Mobile-First App Law

Dua hukum yang berlaku di **semua** gaya, semua proyek, semua halaman:

1. **Jangan mengotak-ngotakkan layar.** Kotak harus punya alasan. Default-nya adalah ruang, tipografi, dan garis hairline—bukan tumpukan panel ber-border.
2. **Rancang di 390px dulu, sebagai app.** Desktop adalah versi lebar dari app yang sama, bukan kanvas utama yang diperkecil ke HP.

Dokumen ini memperkuat bagian layout di [`ui-ux-craft.md`](./ui-ux-craft.md) dan berlaku bahkan ketika sebuah signature style mendefinisikan kartu.

---

## 1. Anti-Box Doctrine: Kotak Harus Membayar Tempatnya

Urutan pemisah dari yang paling disukai ke paling terakhir:

| Prioritas | Alat | Kapan dipakai |
| :--- | :--- | :--- |
| 1 | **Ruang kosong** (`space-y`, padding, whitespace) | Default untuk hampir semua pengelompokan. |
| 2 | **Hairline** (`border-b`, `divide-y`, `divide-x`) | Memisahkan baris/kolom yang masih satu kelompok. |
| 3 | **Full-bleed band** (tint, `slate-950`, foto) | Memisahkan section besar tanpa kotak. |
| 4 | **Well** (input, code, media) | Hanya saat konten butuh permukaan inset. |
| 5 | **Card** | Hanya untuk objek diskret yang bisa diklik/dipindah, atau modal. |
| 6 | **Nested box** | Nyaris tidak pernah. Maksimal satu well di dalam satu card. |

### Aturan keras

- **Satu section bukan card.** Jangan membungkus seluruh section/form/panel dalam kotak ber-border dan rounded.
- **Satu kelompok konten, maksimal satu kotak terlihat.** Kalau border bisa dihapus tanpa kehilangan makna, hapus.
- **Jangan menumpuk border + shadow + background tint sekaligus** kecuali untuk modal/overlay yang memang mengambang.
- **Jangan mengulang kartu untuk data baris.** Pakai `divide-y` list.
- **Jangan memakai kartu untuk statistik.** Pakai hairline grid `divide-x`.
- **Jangan card-in-card-in-card.** Kalau butuh tiga lapis, hierarkinya belum jelas—perbaiki tipografi dan spacing, bukan menambah kotak.
- **Jangan memakai kotak untuk menutupi hierarki yang lemah.** Kotak bukan solusi untuk judul yang tidak tegas.

### Contoh: salah vs benar

**Salah — section dibungkus card, lalu card lagi:**

```html
<section class="p-6">
  <div class="rounded-2xl border bg-white p-6 shadow-lg">
    <div class="rounded-xl border bg-white p-6">
      <h2>…</h2>
      <div class="rounded-lg border p-4">…</div>
    </div>
  </div>
</section>
```

**Benar — section terbuka, kelompok dipisah hairline:**

```html
<section class="w-full border-b border-slate-200/80 px-0 sm:px-6 lg:px-8">
  <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 md:border-x md:border-slate-200/80">
    <h2 class="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">…</h2>
    <p class="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">…</p>

    <div class="mt-8 divide-y divide-slate-200/80 border-y border-slate-200/80">
      <div class="py-4">…</div>
      <div class="py-4">…</div>
    </div>
  </div>
</section>
```

**Salah — empat kartu KPI bertumpuk shadow:**

```html
<div class="grid grid-cols-2 gap-4">
  <div class="rounded-2xl border bg-white p-5 shadow-md">Omzet</div>
  <div class="rounded-2xl border bg-white p-5 shadow-md">Pesanan</div>
  …
</div>
```

**Benar — satu baris hairline:**

```html
<div class="grid grid-cols-1 divide-y divide-slate-200/80 border-y border-slate-200/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
  <div class="px-4 py-5">Omzet</div>
  <div class="px-4 py-5">Pesanan</div>
  …
</div>
```

### Kapan kotak masih boleh

Kotak boleh dipakai hanya jika ia **membawa batas interaksi atau media**:

- kartu produk/artikel yang seluruhnya bisa diklik;
- modal, dialog, bottom sheet, popover;
- blok kode, input, atau media yang butuh permukaan inset;
- satu callout penting (maksimal satu per section);
- frame foto/video.

Di luar itu, pilih ruang dan hairline.

---

## 2. Mobile-First App Law

### Urutan perancangan

1. **390px** — susun informasi, aksi, navigasi, dan state lengkap di sini.
2. **768px** — tambah kolom hanya jika konten benar-benar butuh.
3. **1024px+** — tambah rail, sidebar, atau grid hairline.
4. **1440px** — jangan melar. Konten tetap di `max-w-6xl` / `max-w-[1240px]`.

Jangan mendesain desktop dulu lalu "mengecilkan" ke HP. Itu menghasilkan layout desktop yang dipaksa, bukan app.

### Ciri UI mobile-first yang terasa seperti app

- **App shell**: sticky top bar (`h-14`), area konten scroll, bottom tab bar, dan `safe-area-inset-bottom`.
- **Aksi utama di thumb zone**: bottom bar, sticky action bar, atau FAB—bukan hanya di pojok kanan atas.
- **Bottom sheet > centered modal** di layar sentuh. Drag handle, swipe-to-dismiss, snap.
- **Full-edge**: section, list, dan panel menempel ujung kiri-kanan. Tidak ada kartu mengambang dengan `mx-4` dan `rounded-2xl`.
- **Satu kolom** di 390. Split hanya mulai 768.
- **Horizontal snap rail** untuk KPI, kategori, atau kartu berulang—bukan grid 2×2 yang memakan setengah layar.
- **Tap target ≥ 44px**, jarak antar-target minimal 8px.
- **Tanpa hover-only**: semua info penting bisa diakses lewat tap, press, long-press, atau swipe.
- **Progressive hiding**: sembunyikan breadcrumb, paragraf pengantar, dan metadata sekunder di HP.
- **Tabel tetap `<table>`** di dalam `overflow-x-auto`; maksimal dua baris ringkas per sel.
- **Motion native**: 150–250ms, sheet slide, page fade/slide, press scale; tidak ada scroll-jacking.
- **PWA hygiene** (bila relevan): `manifest`, `theme-color`, touch icon, `overscroll-behavior`, safe-area.

### Full-edge mobile, secara konkret

```html
<!-- Section mobile: tanpa margin samping, tanpa radius -->
<section class="w-full border-b border-slate-200/80 px-0 md:px-6 lg:px-8">
  <div class="mx-auto max-w-6xl md:border-x md:border-slate-200/80">
    <div class="px-4 py-8 md:px-6 md:py-16">
      <!-- konten -->
    </div>
  </div>
</section>
```

```html
<!-- Baris data mobile: full-edge, hairline, bukan kartu -->
<ul class="divide-y divide-slate-200/80 border-y border-slate-200/80">
  <li class="flex items-center gap-3 px-4 py-3.5">
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-semibold text-slate-950">Nama item</p>
      <p class="truncate text-xs text-slate-500">metadata · status</p>
    </div>
    <AppIcon name="chevron-right" class="h-4 w-4 shrink-0 text-slate-400" />
  </li>
</ul>
```

```html
<!-- Bottom bar + safe area -->
<nav class="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
  <div class="mx-auto grid h-14 max-w-lg grid-cols-5 items-center">
    <!-- tab items -->
  </div>
</nav>
```

### Checklist mobile 390

- [ ] Tidak ada kartu mengambang dengan margin samping.
- [ ] Semua section full-edge; teks punya padding dalam yang cukup.
- [ ] Aksi utama bisa dijangkau jempol.
- [ ] Tidak ada grid 2×2 KPI; sudah jadi rail atau hairline.
- [ ] Modal di HP adalah bottom sheet, bukan dialog tengah.
- [ ] Tidak ada hover-only atau tooltip-only.
- [ ] Tap target ≥ 44px; tidak ada target berdekatan < 8px.
- [ ] Tidak ada horizontal scroll di halaman (kecuali rail yang disengaja).
- [ ] Bottom bar tidak menutupi konten; ada clearance + safe area.
- [ ] Tipografi turun ke 14–16px body, 24–28px heading; tidak ada teks mikro yang tidak terbaca.

---

## 3. Desktop Adalah Versi Lebar dari App

- Informasi dan urutan aksi tetap sama dengan mobile; desktop hanya menambah kolom dan ruang.
- Sidebar hanya jika ia menghemat navigasi nyata; kalau tidak, top nav sudah cukup.
- Gunakan **hairline grid** (`divide-x`, `border-b`) untuk panel dan metrik—bukan pulau kartu.
- Jangan mengubah baris mobile menjadi kartu mengambang hanya karena ada ruang.
- Konten tetap di rail (`max-w-6xl`) atau container (`max-w-[1240px]`); jangan melar ke seluruh viewport.
- Whitespace adalah kemewahan, bukan kotak.

---

## 4. Anti-Patterns

- Section dibungkus card rounded dengan shadow.
- Card di dalam card di dalam card.
- Setiap statistik punya kartu ber-border sendiri.
- Empat KPI disusun 2×2 di HP.
- Modal tengah layar di HP.
- Kartu `mx-4 rounded-2xl` di mobile.
- Form di dalam panel di dalam panel.
- Tooltip hover sebagai satu-satunya cara melihat informasi.
- Border + shadow + tint dipakai bersamaan untuk konten statis.
- Kotak dipakai untuk menutupi hierarki tipografi yang lemah.
- Desktop layout yang diperkecil, bukan mobile layout yang diperlebar.

---

## 5. Checklist Anti-Box

- [ ] Bisa hapus border ini tanpa kehilangan pengelompokan? Jika ya, hapus.
- [ ] Apakah ini section yang dibungkus card? Jika ya, buka.
- [ ] Apakah ada card-in-card? Hapus satu lapis.
- [ ] Apakah setiap KPI punya kartu sendiri? Ganti jadi hairline rail.
- [ ] Apakah ada border + shadow + tint sekaligus pada konten statis? Kurangi.
- [ ] Apakah mobile 390 terlihat seperti app, bukan desktop yang dipersempit?
- [ ] Apakah semua section full-edge di mobile?
- [ ] Apakah aksi utama ada di thumb zone?
- [ ] Apakah modal HP sudah bottom sheet?
- [ ] Apakah ada hover-only affordance? Tambah tap/press.
- [ ] Apakah ada overflow horizontal?
- [ ] Apakah desktop tetap terbuka dan tidak kembali menjadi pulau kartu?
