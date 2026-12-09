# Rasyiqi UI/UX & Design Craft Specification

The visual identity and user experience in Rasyiqi projects must feel **designer-crafted, editorial, and human-centered**—the polar opposite of generic AI-generated templates.

Dokumen ini mendefinisikan secara eksplisit **Taste Desain** yang diwajibkan serta **Daftar Hal yang DILARANG / TIDAK DISUKAI (Strict Blacklist)** dalam pengembangan antarmuka (UI/UX).

---

## 1. 5 Dosa Besar AI Slop (Strict Blacklist Desain Generik)

Prinsip dasar: *Jika sebuah antarmuka terlihat seperti template AI instan, maka antarmuka tersebut GAGAL.*

AI coding agents sering kali menghasilkan antarmuka yang technically rapi tetapi hampa, pasaran, dan menjemukan. Berikut 5 penyakit utama AI Slop yang **DIHARAMKAN KERAS** dalam standar Rasyiqi:

### ❌ 1. Palet Warna Pasaran (Gradasi Ungu, Biru Elektrik, dan Pink Neon / Cyber-Gradient)
- **Ciri AI Slop**: Menggunakan perpaduan warna ungu, biru elektrik, atau pink neon secara berlebihan pada background, teks gradient, border, atau tombol CTA agar terlihat "modern" atau "futuristik". Hasilnya generik, murahan, dan tidak memiliki identitas brand yang berjiwa.
- **Standar Rasyiqi**: 
  - Gunakan palette **Layered Neutrals** yang tenang dan matang (`neutral-50` $\to$ `neutral-100` $\to$ `white` di light mode; `neutral-950` $\to$ `neutral-900` $\to$ `neutral-800` di dark mode).
  - Aksen warna dipakai secara disiplin dan fungsional (Emerald untuk uang/sukses, Amber untuk VIP/perhatian, Rose untuk bahaya/hapus, Indigo untuk workspace teknis). **Haram menggunakan gradasi neon ungu/pink tanpa identitas brand yang otentik.**

### ❌ 2. Tipografi yang Itu-Itu Saja (Monoton, Kaku & Tanpa Ritme)
- **Ciri AI Slop**: Memakai font sans-serif default yang sangat umum (Inter/Roboto) secara datar tanpa eksperimen hirarki yang kuat. Ukuran dan ketebalan (*font weight*) terasa kaku, tidak memiliki ritme visual yang enak dibaca mata manusia.
- **Standar Rasyiqi**:
  - Ciptakan kontras ritme yang tajam: Judul utama berkarakter tegas (`tracking-tight font-extrabold text-neutral-900 dark:text-neutral-100`), teks pengantar proporsional (`text-base text-neutral-600 dark:text-neutral-300 leading-relaxed`).
  - **Monospace untuk data teknis & finansial**: Angka rupiah, persentase, kode kupon, nomor invoice, dan token ID **wajib** menggunakan `font-mono tracking-wider font-semibold` agar baris data rapi dan presisi saat dipindai mata.

### ❌ 3. Layout "Kartu di Dalam Kartu" & Hero Section Klise
- **Ciri AI Slop**:
  - **Hero Section Klise**: Hampir selalu formula seragam yang membosankan: Badge kecil di atas $\to$ H1 teks besar di kiri $\to$ Tombol CTA ungu $\to$ Mockup 3D atau ilustrasi melayang di sebelah kanan.
  - **Card-in-Card Monoton**: Menumpuk informasi ke dalam 3 kotak simetris identik yang diulang-ulang tanpa dinamika visual.
- **Standar Rasyiqi**:
  - **Grid Asimetris Berbasis Hairline, Bukan Pulau Kartu**: Atur tata letak berdasarkan hierarki kepentingan informasi. Fitur utama mendapat area lebar, fitur pendukung area ringkas—tetapi pemisahnya `divide-x`/`divide-y` dan border section, bukan tumpukan kartu ber-shadow. Section terbuka (ruang + tipografi) lebih disukai daripada panel berbingkai.
  - **Hero Section Kontekstual**: Gunakan komposisi editorial yang berani—bisa berupa split panel fungsional, live interactive preview langsung di hero, atau minimalis tipografis yang percaya diri tanpa ilustrasi 3D hampa.

### ❌ 4. Antarmuka Dingin & Kurang Karakter (Soul-less / Hampa)
- **Ciri AI Slop**: Tampilan secara teknis rapi dan simetris, tetapi terasa steril, kaku, dan seperti dibuat oleh robot tanpa sentuhan desainer manusia. Tidak ada elemen kejutan, tanpa mikro-interaksi bermakna, dan tanpa rasa sentuhan (*tactile sense*).
- **Standar Rasyiqi**:
  - Berikan jiwa (*soul*) melalui **Tactile Micro-Interactions**: Tombol yang terasa membal saat ditekan (`hover:scale-[1.02] active:scale-[0.98] transition-all duration-150`), border halus yang menyala saat input difokuskan, dan transisi antar-state yang halus.
  - Detail visual fungsional: Tag status yang jelas, avatar bertumpuk yang rapi, dan sistem ikon vektor buatan tangan via [`<AppIcon>`](../assets/AppIcon.vue) alih-alih emoji mentah.

### ❌ 5. Logika UX yang Dangkal (Hanya Happy Path, Mengabaikan Edge Case Nyata)
- **Ciri AI Slop**: AI hanya merancang berdasarkan data rata-rata ideal (*happy path*). Ketika dijalankan di dunia nyata, desainnya hancur saat menemui kondisi tak terduga (*edge cases*).
  - Teks nama produk panjang meluap merusak layout (*text overflow*).
  - Tampilan kosong (*empty state*) jelek atau tidak ada tombol aksi pemulihan.
  - Error state tidak memberikan pesan solutif, hanya mengatakan "Gagal".
  - Koneksi lambat/terputus membuat layar beku tanpa indikator loading parsial.
- **Standar Rasyiqi**:
  - **Zero Failure on Edge Cases**: Setiap komponen data wajib memiliki **5 state** (bukan hanya happy path):
    1. *Loading*: Skeleton loader dengan aspek rasio persis seperti konten asli (mencegah Layout Shift / CLS), bukan spinner kosong di tengah layar.
    2. *Empty (0 item)*: Empty state bermartabat: jelaskan apa yang kosong, mengapa, dan beri CTA pemulihan.
    3. *Error & Offline*: Pesan aman yang solutif, kode/status jelas, dan tombol coba lagi (*Retry*). Jangan bocorkan stack trace.
    4. *Overflow / Teks Panjang*: `truncate` / `line-clamp-2`, wrapping aman, dan angka panjang tidak merusak grid.
    5. *Submitting / Disabled*: Saat aksi berjalan, tombol disabled dengan label progres; cegah double-submit dan pertahankan input saat gagal.
  - **Konsistensi visual**: jarak, radius, warna, dan tipografi hanya dari token ([Design System](./design-system.md)); kontras teks memenuhi WCAG 2.2 AA; layout diuji dari 390px ke atas, bukan desktop yang diperkecil.
  - **Data asli, bukan dummy**: uji dengan bentuk data produksi, bukan fixture yang selalu rapi.
    - Gambar gagal dimuat: fallback yang menempati ruang sama + `alt` bermakna; jangan biarkan ikon rusak.
    - Angka `0`, `null`, dan `undefined` dibedakan secara sadar; `0` bukan "tidak ada data".
    - Daftar ribuan baris: pagination server + virtualisasi; jangan render semua baris lalu berharap lancar.
    - Teks dari user (nama, alamat, catatan) dianggap panjang dan berbahaya; escape + truncate/wrap.
  - **Jaringan & sesi nyata**: latensi tinggi tetap memberi umpan balik (skeleton/progress), aksi masuk disabled dengan guard double-submit, kegagalan API memunculkan toast jujur + retry, dan token kedaluwarsa di tengah form tidak menghapus draft—arahkan re-auth lalu kembalikan ke konteks semula.

---

## 2. Strict Blacklist Detail Lainnya

### ❌ 6. Bare Unicode Emojis di UI SaaS / Dashboard
- **Yang Tidak Disukai**: Menaruh emoji mentah di dalam judul, label tombol, badge status, atau navigasi:
  - ❌ `💡 Tips Panduan`, `🚀 Dashboard`, `🔥 Promo Spesial`, `👑 VIP Member`
- **Kenapa Ditolak**: Emoji mentah dirender secara acak dan sangat berbeda oleh sistem operasi (Windows vs Apple vs Android vs Linux), terlihat tidak konsisten, kekanak-kanakan, dan merusak keselarasan tipografi profesional.
- **Standar yang Disukai**: Gunakan komponen vektor SVG seragam [`<AppIcon>`](../assets/AppIcon.vue) dengan warna semantik yang terukur.

### ❌ 7. Kontras Rendah & Teks "Mati" (Accessibility Sins)
- **Yang Tidak Disukai**:
  - Teks abu-abu di atas background abu-abu terang (`text-neutral-400` di atas `bg-neutral-100`) sehingga sulit dibaca.
  - Dark mode hitam pekat OLED `#000000` dengan teks putih murni 100% `#ffffff` yang menusuk mata, atau sebaliknya dark mode abu-abu kabur tanpa kontras.
  - Menghilangkan *focus ring* (`outline: none` tanpa pengganti `focus-visible`), membuat pengguna keyboard buta navigasi.
- **Standar yang Disukai**:
  - Rasio kontras teks minimum 4.5:1 untuk teks normal (WCAG AA).
  - Dark mode elegan menggunakan palette `neutral-950` untuk canvas, `neutral-900` untuk kartu, `neutral-800` untuk wells, dan `neutral-100` untuk teks primer.
  - Selalu sertakan `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`.

### ❌ 8. Container Inception & Kekacauan Padding/Spacing (Matryoshka Box Syndrome)
- **Yang Tidak Disukai**:
  - **Container Inception (Kotak di Dalam Kotak)**: Menaruh kartu di dalam kartu di dalam container di dalam panel (`div.card > div.inner-card > div.sub-box`), masing-masing dengan border, shadow, dan rounded corner sendiri! Ini membuang 50% ruang layar, membuat konten utama terjepit di celah sempit, dan terlihat sangat amatir.
  - **Nested Padding Compounding**: Wadah luar `p-6`, anaknya `p-6`, cucunya `p-6`, sehingga area konten sebenarnya hanya tersisa kolom kecil selebar 150px.
  - **Ruang Hampa Berlebihan (Empty Void)**: Memberikan jarak raksasa (`py-32` atau `space-y-20`) pada form atau dashboard yang memaksa pengguna scroll berkali-kali tanpa isi yang bermakna.

### ❌ 9. Teks Bertele-tele & Tombol Boros Kata ("Kalau Mau Nulis Artikel Bukan Disini")
- **Yang Tidak Disukai**:
  - **Paragraf Dongeng & Gaya "Website Jurnal"**: Di bawah judul halaman, di kartu direktori/agenda, atau di detail acara diberi penjelasan panjang lebar penuh teks. **Ini antarmuka produk/direktori kerja, bukan blog artikel atau jurnal ilmiah!**
  - **Tombol Boros Kata**: Tombol yang bisa 1 kata dibuat 2 atau 3 kata: *"Simpan Perubahan"*, *"Tambahkan Produk Baru"*, *"Lakukan Pembayaran"*.
  - **Aksi Tabel Dipenuhi Tombol Teks Panjang**: Baris tabel dipenuhi tombol teks panjang atau 3+ baris metadata yang membuat baris terlihat "gemuk".
  - **Tombol & Menu Dobel Redundan**: Menyediakan tombol pintas "Lihat Halaman Publik" padahal link sama sudah ada di sidebar, menampilkan tombol "+ Entri" saat pengguna sudah berada di halaman `#entry`, atau membuat menu "Profil Toko" terpisah padahal header sidebar identitas toko bisa langsung diklik.
- **Standar yang Disukai**:
  - **Header Super Ringkas ("Cukup Judul")**: Judul cukup 1–2 kata di header. Hilangkan duplikasi judul/deskripsi pengulang di dalam badan halaman. Di mobile app bar, **cukup tampilkan tombol menu + judul** tanpa breadcrumb bertumpuk.
  - **The One-Word Button Rule**: Jika cukup 1 kata, WAJIB 1 kata! ("Simpan", "Tambah", "Hapus", "Salin", "Ekspor", "Filter", "Batal", "Bayar").
  - **Icon-Only Action**: Aksi berulang di tabel/card wajib berupa tombol ikon bersih (`<AppIcon>`) dengan tooltip & `aria-label`.

### ❌ 10. Menganggap Pengguna Bodoh (Patronizing & Nanny-State UX)
- **Yang Tidak Disukai**:
  - Tur onboarding unskippable yang memblokir layar.
  - Modal konfirmasi bawel untuk setiap klik sepele yang bisa di-undo.
  - Teks penjelasan "Captain Obvious" yang mengulang label input.
  - Empty state kartun dengan teks merengek manja.
  - Memblokir paste pada input kata sandi (merusak password manager).
- **Standar yang Disukai**:
  - **Asumsikan Pengguna Cerdas**: Biarkan pengguna langsung bekerja.
  - **Undo > Dialog Konfirmasi**: Eksekusi instan + toast ringan `[Urungkan]` (lihat implementasi [`useToast.ts`](../assets/useToast.ts) dan [`AppToast.vue`](../assets/AppToast.vue)). Konfirmasi pop-up HANYA untuk aksi destruktif permanen.
  - **Komunikasi Dewasa**: Nada bicara profesional, tenang, dan solutif.
  - **Keyboard First**: Dukung shortcut (`Esc`, `Cmd+S`, `Enter`). Jangan pernah blokir paste.

### ❌ 11. Jargon Bombastis (Bahasa Sok Keren untuk Fitur Biasa)
- **Yang Tidak Disukai**:
  - Memanggil filter biasa sebagai *"AI-Powered Cognitive Intelligence Filter"*.
  - Memanggil unggah file sebagai *"Decentralized Cloud Asset Vault"*.
  - Memanggil ekspor CSV sebagai *"Big Data Enterprise Warehouse Pipeline"*.
- **Standar yang Disukai**:
  - Gunakan bahasa membumi dan jujur: *"Filter"*, *"Unggah Gambar"*, *"Ekspor CSV"*, *"Notifikasi Email"*.

### ❌ 12. Teks Terbuka Memenuhi Layar (Gunakan Tooltip)
- **Yang Tidak Disukai**: Menulis paragraf penjelasan 2–3 baris secara telanjang di bawah setiap opsi form.
- **Standar yang Disukai**: Sembunyikan penjelasan teknis di balik **Tooltip halus** (`<AppIcon name="help-circle" />`).

### ❌ 13. Fitur Prematur & Dead Affordances (Anti-Setengah Matang)
- **Yang Tidak Disukai**:
  - Tombol atau tautan palsu bertuliskan *"Segera Hadir"*, *"Under Construction"*, atau memicu `alert('Coming soon')`.
  - Tombol disabled permanen tanpa penjelasan mengapa tombol tersebut tidak aktif.
  - Form input tanpa status loading (`isSubmitting`) yang membiarkan pengguna mengklik berkali-kali (*double submit*).
  - Elemen antarmuka yang hanya jalan di *happy path*, tapi langsung rusak/hancur saat data kosong atau jaringan bermasalah.
- **Standar yang Disukai**:
  - **Kematangan Menyeluruh**: Jika suatu fitur belum siap dipakai secara utuh, **jangan tampilkan tombol atau menu palsu di UI!**
  - **State Lengkap Wajib Ada**: Setiap interaksi wajib memiliki state lengkap: idle, hover, loading/submitting, disabled, empty state bermartabat, dan error recovery.

---

## 3. Layout Law: Public Editorial vs App Workspace, Full-Edge Mobile & Hairline Grid Desktop

Ini adalah hukum tata letak fundamental Rasyiqi yang memisahkan portal publik dari aplikasi kerja, sekaligus membedakannya dari template AI mengambang:

### 0. Pemisahan Kontainer: Halaman Publik (maks `1240px`) vs App Workspace (`w-full`)
- **Halaman Publik / Katalog / Direktori**: Di desktop, seluruh halaman publik wajib punya **batas atas lebar**, bukan melar mengikuti viewport. Default container `1240px`; untuk halaman berbasis teks/editorial gunakan rail `max-w-6xl` (`1152px`) dengan `md:border-x`, dan halaman netral yang padat teks boleh turun ke `1080px`. Kartu produk/toko/agenda menggunakan desain **flat hairline** atau grid tanpa box container bertumpuk ("kartu di dalam kartu"), berfokus pada keterbacaan cepat (*scannable*), bukan blok teks panjang ala jurnal. Di 1440px+ konten **tidak boleh stretch** ke tepi layar.
- **Dashboard & Admin Workspace (`/dashboard`, `/admin`)**: Halaman operasional **TIDAK BOLEH** memakai container front sempit (`max-w-[1080px]` / `max-w-5xl`). Wajib menggunakan **Full-Width Viewport App Shell (`w-full`)** dengan sidebar kiri docked + sticky top header (`h-14`), sehingga antarmuka benar-benar terasa seperti aplikasi kerja profesional, bukan halaman depan biasa.
- **Sub-URL Terpisah vs Halaman Panjang**: Setiap seksi operasional utama memiliki URL bersihnya sendiri (misal `/dashboard` untuk ringkasan, `/dashboard/produk` untuk produk), bukan ditumpuk menjadi satu halaman scroll raksasa.
- **Form 2 Kolom Asimetris (Anti-Dead-Whitespace)**: Di desktop, jangan membiarkan form rata kiri (`max-w-3xl`) menyisakan ruang kosong mati (*empty void*) di kanan:
  - **Form Publik / Pengajuan** (misal pasang iklan, kirim entri publik): Beri sidebar kanan berisi **Live Preview + Tips Input**.
  - **Form Operasional Workspace** (misal entri lapangan / admin editor): Rombak menjadi layout **2 kolom penuh** yang produktif (kolom kiri: field utama; kolom kanan: ringkasan konteks aktif, upload media/foto, dan tombol simpan/terbitkan).

### A. Mobile: True App-First (Full-Edge, Cukup Judul, Horizontal KPI Rail & Progressive Hiding)
Layar smartphone (375px–414px) **BUKAN sekadar versi kecil dari desktop**. Mobile wajib terasa seperti native app dengan strategi *progressive hiding* (menyembunyikan elemen non-esensial agar fokus ke tugas utama):

- **Semua Harus Full-Edge**: Seluruh panel, bar, tabel, form strip, dan kontainer di mobile wajib menempel penuh dari ujung kiri ke ujung kanan layar (`w-full border-x-0 border-y border-neutral-200 dark:border-neutral-800 rounded-none`), tanpa margin samping `mx-4` atau kartu membulat `rounded-2xl` yang menyia-nyiakan lebar layar. Lakukan audit ketat untuk memastikan tidak ada elemen tersisa yang masih ber-card mengambang di mobile.
- **App Bar Mobile: Cukup Judul (No Breadcrumb)**: Header sticky di mobile cukup menampilkan tombol menu drawer + judul halaman singkat (**"Cukup Judul"**). **Dilarang menaruh breadcrumb** atau subjudul pengulang di mobile yang bikin header sesak.
- **Sembunyikan Elemen Sekunder di Mobile**: Elemen pembantu desktop seperti tips sidebar, kolom tabel minor, metadata sekunder, dan paragraf deskripsi pengantar disembunyikan secara sengaja di mobile agar layar tetap lega.
- **KPI Stats Mobile: Horizontal Scroll Rail (Anti-2x2 Tumpuk)**: Barisan kartu angka/KPI di mobile **DILARANG** disusun menjadi grid 2x2 atau bertumpuk vertikal memakan setengah layar! Wajib jadikan 1 baris **horizontal scroll** (`flex overflow-x-auto snap-x snap-mandatory gap-0 divide-x md:grid md:grid-cols-4`), agar ringkasan angka tetap ringkas dan langsung masuk ke area kerja utama.
- **Tabel Tetap `<table>` dengan Horizontal Scroll**: Di mobile, data tabular operasional **tetap dirender sebagai `<table>`** di dalam wrapper `overflow-x-auto` (bukan diubah paksa menjadi daftar kartu bertumpuk tinggi).
- **Minimal / No Round & Compact Density**: Sudut panel di mobile `rounded-none` (0px) atau maksimal `rounded-sm`, dengan padding padat (`py-3 px-4`).

```html
<!-- Contoh Standar Mobile: Full-Edge App Bar (Cukup Judul), Horizontal KPI Rail & Scrollable Table -->
<header class="sticky top-0 z-20 h-14 flex items-center justify-between px-4 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
  <div class="flex items-center gap-3 min-w-0">
    <button type="button" class="md:hidden p-1.5 -ml-1.5" aria-label="Menu">...</button>
    <h1 class="font-bold text-base tracking-tight truncate">Agenda</h1>
  </div>
  <a href="#baru" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-neutral-900 text-white">Tambah</a>
</header>

<!-- KPI Rail: 1 baris horizontal scroll di mobile, 4 kolom hairline di desktop -->
<div class="flex overflow-x-auto snap-x snap-mandatory divide-x divide-neutral-200 border-b border-neutral-200 md:grid md:grid-cols-4 md:overflow-visible">
  <div class="shrink-0 min-w-[46%] snap-start md:min-w-0 p-4">...</div>
</div>
```

---

### B. Desktop: Header-First Chrome & Hairline Grid Architecture ("Dipisah Garis-Garis")
Di desktop, antarmuka **TIDAK BOLEH** terlihat seperti sekumpulan kartu pulau yang mengambang terpisah di atas background abu-abu dengan drop-shadow tebal. Antarmuka desktop Rasyiqi mengadopsi **Estetika Arsitektural Garis Hairline (Swiss Grid / Linear / Bloomberg Precision)** dengan tata kelola header yang disiplin:

- **Header-First Single Source of Truth**:
  - **Judul & Aksi Utama Pindah ke Sticky Header (`h-14`)**: Judul halaman/tab aktif tampil di sisi kiri top header. **Hapus judul duplikat & deskripsi pengulang di dalam badan halaman/panel**.
  - **Aksi Kontekstual per Tab/Halaman**: Tombol primer panel (misal `+ Tambah Agenda`, `Direktori`, `+ Daftarkan Akun`, `Simpan`) dipindahkan ke sisi kanan top header desktop dan tampil kontekstual sesuai tab yang sedang aktif. Sembunyikan tombol duplikatnya di toolbar dalam panel pada `md+` (cukup tampil di mobile dengan `md:hidden` bila diperlukan).
  - **Tanpa Navigasi Ganda**: Jika sidebar header sudah menampilkan identitas toko/user, jadikan elemen identitas tersebut dapat diklik langsung menuju profil/pengaturan daripada membuat menu "Profil Toko" terpisah. Hilangkan pula tombol pintas publik jika link identik sudah ada di sidebar, dan sembunyikan CTA pintas menuju halaman/tab yang sedang aktif dibuka.
- **Pemisah Garis Hairline 1px**: Panel, kolom navigasi, dan seksi konten disatukan dan dipisahkan oleh garis rambut 1px yang tajam (`border-r`, `border-b`, `divide-x`, `divide-y` `border-neutral-200 dark:border-neutral-800`).
- **Unified Docked Panels & Sudut Tegas**: Header, sidebar, filter, dan kanvas utama menempel rapat satu sama lain (*docked*). Sudut kontainer desktop maksimal `rounded-lg` (8px) atau `rounded-none` saat menempel ke tepi viewport.

```html
<!-- Contoh: Dashboard Desktop dengan Garis-Garis Hairline (Docked Architecture) -->
<div class="grid grid-cols-12 min-h-screen bg-white dark:bg-neutral-900 border-x border-neutral-200 dark:border-neutral-800">
  <!-- Sidebar: Dipisah garis tegak 1px di kanan -->
  <aside class="col-span-3 border-r border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
    <div class="font-bold text-sm tracking-tight text-neutral-900 dark:text-neutral-100">Navigasi</div>
    <!-- Menu items dipisah rapi -->
  </aside>

  <!-- Area Konten Utama -->
  <main class="col-span-9 flex flex-col">
    <!-- Header: Dipisah garis horizontal 1px di bawah -->
    <header class="h-14 border-b border-neutral-200 dark:border-neutral-800 px-6 flex items-center justify-between">
      <h1 class="font-bold text-base tracking-tight text-neutral-900 dark:text-neutral-100">Pesanan</h1>
      <button class="px-3 py-1.5 rounded-md text-xs font-semibold bg-neutral-900 text-white">Ekspor</button>
    </header>

    <!-- Baris Metrik: Dipisah garis tegak 1px antar metrik (Swiss Grid) -->
    <div class="grid grid-cols-3 border-b border-neutral-200 dark:border-neutral-800 divide-x divide-neutral-200 dark:divide-neutral-800">
      <div class="p-5">
        <span class="text-xs text-neutral-500 font-medium">Total Omzet</span>
        <div class="text-xl font-bold font-mono mt-1 text-neutral-900 dark:text-neutral-100">Rp 48.250.000</div>
      </div>
      <div class="p-5">
        <span class="text-xs text-neutral-500 font-medium">Pesanan Sukses</span>
        <div class="text-xl font-bold font-mono mt-1 text-emerald-600 dark:text-emerald-400">1.284</div>
      </div>
      <div class="p-5">
        <span class="text-xs text-neutral-500 font-medium">Konversi</span>
        <div class="text-xl font-bold font-mono mt-1 text-indigo-600 dark:text-indigo-400">4.8%</div>
      </div>
    </div>

    <!-- Tabel Data: Dipisah garis horizontal tipis per baris -->
    <div class="divide-y divide-neutral-200 dark:divide-neutral-800">
      <!-- Table rows -->
    </div>
  </main>
</div>
```

---

### C. Mobile Gestures & Interaction Parity (Pola Sentuh Khas Mobile)
Dilarang memaksakan pola interaksi desktop (hover tooltip, dropdown klik kecil, pagination tabel angka sempit, dialog pop-up tengah layar) ke dalam tampilan mobile. Antarmuka mobile wajib mengadopsi gestur alami jempol:

1. **Modal Bottom Sheet Over Center Dialog**:
   - Pada layar sentuh / mobile (`<640px`), modal di tengah layar wajib diganti dengan **Bottom Sheet** yang menempel di bawah.
   - Sediakan pegangan visual (*pill drag handle*: `w-10 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700 mx-auto mb-3`) dan dukung sapuan ke bawah (*swipe-to-dismiss*).
2. **Swipe-to-Action pada Baris Data**:
   - Di perangkat sentuh (`@media (pointer: coarse)`), baris daftar dapat disapu:
     - **Swipe Kiri (Destruktif)**: Menampilkan latar merah mawar (`bg-rose-600`) dan aksi hapus dengan peringatan.
     - **Swipe Kanan (Konstruktif)**: Menampilkan latar hijau zamrud (`bg-emerald-600`) dan aksi edit/pin.
     - Dilengkapi *snap-back physics* jika tarikan tidak melampaui batas ambang (*threshold*).
3. **Long Press untuk Aksi Kontekstual & Multi-Seleksi**:
   - Tekan-lama (350–500ms) pada item mobile memicu menu kontekstual atau mengaktifkan mode multi-seleksi (checklist massal), diiringi haptic feedback halus (`navigator.vibrate?.(40)` pada web).
4. **Horizontal Scroll Chips dengan Snap Alignment**:
   - Filter status, kategori, atau tag disusun mendatar dalam kontainer `overflow-x-auto snap-x snap-mandatory scrollbar-none`.
   - Pasang gradient fade mask di ujung kanan (`mask-image: linear-gradient(to right, black 85%, transparent 100%)`) agar pengguna tahu ada konten kelanjutan tanpa perlu scrollbar tebal yang merusak pemandangan.
5. **Collapsible Header & Smooth Accordion**:
   - Header halaman yang besar meluruh (*collapse*) menjadi top bar ramping saat scroll ke bawah untuk memaksimalkan area baca.
   - Konten detail tersembunyi disajikan dalam *accordion* yang melipat/membuka dengan rotasi chevron halus ($180^\circ$) dan transisi tinggi tanpa memicu layout shift mendadak.

---

## 4. Open Layout Law: Kotak Harus Membayar Tempatnya (Anti-Box Default)

Rasyiqi tidak menyukai layar yang diotak-ngotakkan. **Default-nya adalah ruang, tipografi, dan garis hairline — bukan panel ber-border.** Detail lengkap + contoh salah/benar: [Open Layout & Mobile-First App Law](./open-layout-mobile-first.md).

### A. Tangga Prioritas Pemisah (wajib dipakai berurutan)

| Prioritas | Alat | Kapan |
| :--- | :--- | :--- |
| 1 | **Ruang kosong** (`space-y`, padding) | Default hampir semua pengelompokan. |
| 2 | **Hairline** (`border-b`, `divide-y`, `divide-x`) | Memisahkan baris/kolom dalam satu kelompok. |
| 3 | **Full-bleed band** (tint, dark, foto) | Memisahkan section besar tanpa kotak. |
| 4 | **Well** (input, code, media) | Hanya saat konten butuh permukaan inset. |
| 5 | **Card** | Hanya objek diskret yang bisa diklik/dipindah, atau modal. |
| 6 | **Nested box** | Nyaris tidak pernah. Maksimal satu well dalam satu card. |

### B. Larangan Keras
- **Section bukan card**: dilarang membungkus seluruh section/form/panel dalam kotak ber-border + rounded + shadow.
- **Satu kelompok konten = maksimal satu kotak terlihat.** Bisa hapus border tanpa kehilangan makna? Hapus.
- **Dilarang border + shadow + tint sekaligus** untuk konten statis (hanya boleh untuk modal/overlay yang benar-benar mengambang).
- **Data baris bukan kartu**: pakai `divide-y` list.
- **Statistik bukan kartu**: pakai hairline grid `divide-x`, bukan empat kartu ber-shadow.
- **Dilarang card-in-card-in-card.** Kalau butuh tiga lapis, hierarki tipografi/spacing belum jelas — perbaiki itu, bukan menambah kotak.

### C. Kapan Kotak Masih Boleh
Hanya jika membawa **batas interaksi atau media**: kartu produk/artikel yang seluruhnya klikable, modal/bottom sheet/popover, blok kode/input/media, satu callout penting per section, atau frame foto/video.

### D. Formula Radius Konsentris
Jika elemen anak diberi sudut melengkung di dalam kontainer yang ber-padding:
$$R_{\text{inner}} = \max(0, R_{\text{outer}} - \text{padding})$$

### E. Sistem Spacing Kelipatan 4px / 8px (No Arbitrary Gaps)
Gunakan spasi yang konsisten berdasarkan grid 4px/8px: `gap-2` (8px), `gap-3` (12px), `gap-4` (16px), `gap-6` (24px). Dilarang margin arbitrer acak (`gap-7`, `gap-11`, `mb-[13px]`, `mt-9`).

---

## 5. Brevity & Micro-Copy Law: Ringkas, Padat, To-the-Point ("Kalau Mau Nulis Artikel Bukan Disini")

- **Header Halaman**: Judul 1–2 kata. Deskripsi maksimal 1 baris pendek (<60 karakter) atau hilangkan jika sudah jelas.
- **The One-Word Button Rule**: Jika cukup 1 kata, WAJIB 1 kata! ("Simpan", "Tambah", "Hapus", "Salin", "Ekspor", "Filter", "Batal", "Bayar").
- **Icon-First Action**: Aksi berulang di tabel/card wajib berupa tombol ikon bersih (`<AppIcon>`) dengan tooltip & `aria-label`.
- **Single Primary Action**: Hanya 1 aksi primer dominan per layar. Hilangkan tombol redundan.

---

## 6. The "Respect User Intelligence" Law ("Jangan Anggap User Bodoh")

- **Undo Over Nanny Confirmations**: Aksi reversibel dieksekusi langsung secara optimistis + toast notifikasi singkat `[Urungkan / Undo]`. Konfirmasi pop-up HANYA untuk aksi destruktif permanen.
- **Fallback ke Informasi Error di UI > Silent Secondary Fallback**: Jangan diam-diam mengalihkan pilihan pengguna ke provider/metode lain saat terjadi kegagalan (misal pembayaran kartu ditolak). Langsung tampilkan pesan error yang jujur, jelas, dan solutif di UI agar pengguna memahami apa yang terjadi dan memegang kendali penuh atas keputusan selanjutnya.
- **No "Captain Obvious" Explanations**: Jangan mengulang label di dalam helper text.
- **Komunikasi Dewasa**: Empty state bermartabat tanpa kartun merengek. Pesan error teknis jujur dan solutif.
- **Keyboard-First**: Dukung `Esc`, `Cmd+S`, `Enter`, `Cmd+K`. Jangan pernah blokir paste password manager.

---

## 7. The "Show, Don't Tell" & Plain Language Law (Tunjukkan Bukti & Bahasa Membumi)

- **Anti-Jargon Matrix**: Gunakan kata jujur dan bersahaja ("Cari", "Ekspor CSV", "Unggah Berkas", "Notifikasi Email"), bukan istilah sok canggih.
- **Don't Tell, But Show**: Dokumentasi wajib memberikan contoh kode nyata (*copy-pasteable*) dan input $\to$ output konkret. Antarmuka wajib menyediakan live preview seketika.

---

## 8. Pola Alur Kerja, Tabel Padat & Identitas Visual

### A. Search-First Select-or-Create (Anti Toggle Button + Form Langsung Muncul)
- **Larangan**: Jangan membuat sepasang tombol segmen mode (`+ Baru` | `Pilih`) yang langsung membuka formulir pembuatan entitas raksasa secara default sebelum user memilih atau mencari data yang sudah ada.
- **Standar**: Sediakan **form pencarian/pilih terlebih dahulu** (*search-first picker*). Tampilkan daftar hasil terfilter saat user mengetik; hanya munculkan CTA **"+ Buat baru..."** dan ekspansi formulir pembuatan *on-demand* ketika entri tidak ditemukan (dengan nilai awal terisi otomatis dari kata kunci pencarian).

### B. Form Sekunder / Pengaturan Jarang Pakai Jadikan Modal (`<dialog>`)
- Form administrasi atau penetapan insidental (seperti *"Daftarkan / Tetapkan Akun Peran"*, tambah kategori, dsb.) **tidak boleh memakan ruang vertikal permanen** di atas tabel kerja utama.
- Pindahkan ke native `<dialog>` modal (atau Bottom Sheet di mobile) yang dipicu dari tombol aksi kontekstual di header.

### C. High-Density Table Rows (Maksimal 2 Baris Vertikal + `align-middle`)
- Baris tabel (`<tr>`) tidak boleh menumpuk 3 baris teks atau lebih sehingga baris terlihat "gemuk" dan lambat dipindai.
- **Batas Keras**: Maksimal **2 baris ringkas** per sel identitas (Baris 1: Nama + badge kunci; Baris 2: Gabungan metadata sekunder dalam 1 baris dengan pemisah tengah `·`, misal `email · Toko: Nama`), dengan perataan vertikal **`align-middle`** dan `truncate`.

### D. Identitas Brand & Logo Geometris
- **Logo Simpel, Abstrak & Mudah Diingat**: Hindari ilustrasi rumit/literal berlebihan. Prioritaskan *abstract geometric vector mark* yang kuat dan terbaca di ukuran favicon 16px maupun header.
- Pada platform multi-tenant/toko, sediakan form unggah logo identitas toko secara terstruktur agar setiap lapak punya identitas visual rapi.

---

## 9. Pola Komponen & Tombol Ideal (Contoh Implementasi)

> Sebelum membuat komponen ini, cek `docs/ui-manifest.json`. Jika `AppButton` sudah ada, pakai atau tambah varian—jangan menyalin markup di bawah menjadi komponen baru. Aturan lengkap: [UI Consistency & Memory Law](./ui-consistency-memory.md).

```html
<!-- Contoh: Tombol Utama Rasyiqi Standar -->
<button
  type="button"
  class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold
         bg-neutral-900 text-white dark:bg-white dark:text-neutral-950
         hover:bg-neutral-800 dark:hover:bg-neutral-100
         hover:scale-[1.02] active:scale-[0.98]
         transition-all duration-150 ease-out
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500
         shadow-2xs hover:shadow-xs
         disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
>
  <AppIcon name="plus" class="w-4 h-4" />
  <span>{{ $t('common.create') }}</span>
</button>
```

---

## 10. Signature Style Library (SIG-01 Warm Amber Editorial)

Skill ini bukan satu gaya. Fondasi netral di atas berlaku untuk semua proyek; di atasnya ada **gaya bernama** yang dipilih per brief. Gaya pertama adalah **SIG-01 Warm Amber Editorial**—karakter visual hangat, jujur, editorial, dan terasa dibuat untuk pasar Indonesia (platform commerce, SaaS kreator, storefront builder, dashboard fintech-adjacent). Ini bukan variasi bebas; ini satu sistem dengan hukum tetap:

1. **Slate untuk struktur, amber untuk nyawa.** Brand hanya `#d97706`/`#f59e0b`; canvas `#f8f9fb`/`#f8fafc`; ink `#0f172a`; body `slate-600`. Violet/lavender dilarang sebagai brand atau warna dominan.
2. **Hairline rail, bukan pulau kartu.** Section publik dibungkus `max-w-6xl` dengan `md:border-x`, dipisah `border-b border-slate-200/80`; konten di dalam `max-w-4xl/5xl`. Mobile full-edge. Jangan menumpuk panel mengambang dengan shadow tebal.
3. **Radius 8px.** Tombol, input, kartu, modal berhenti di 8px; `rounded-full` hanya untuk status pill. Satu-satunya pengecualian besar adalah sticky note kertas (16px) karena ia objek fisik, bukan panel UI.
4. **Hero type-led.** Headline `font-extrabold tracking-tight` (bukan mockup 3D), satu frasa amber, highlighter `amber-200/70` miring, satu garis SVG yang menggambar saat load, dot-grid + satu glow + analytics wave sebagai ground. Subtitle satu baris, maksimal dua aksi.
5. **Satu ide satu layar.** Satu komposisi, satu aksi utama, satu heading. Jangan mengulang struktur section yang sama dua kali.
6. **Tipografi editorial.** Plus Jakarta Sans variable 200–800; heading 800; body 14–16px `slate-600`; micro label 10–12px uppercase `tracking-wider`; semua angka, indeks `01`, harga, persen, tanggal, dan username memakai mono.
7. **Komponen taktil.** Primary dark slate, accent amber gradient (hanya satu per view), secondary putih ber-border; `hover:-translate-y-0.5`, `active:scale-95`, focus ring amber. Kartu putih ber-hairline `slate-200`, hover lift 2px. Input fokus amber dengan ring 3px `rgba(217,119,6,0.15)`.
8. **Motion disiplin.** Micro 150–200ms `cubic-bezier(0.16,1,0.3,1)`; hero entrance 650ms stagger 0/120/240ms; loop ambient 8–12s; marquee 24–28s. Hanya `transform`/`opacity`, hormati `prefers-reduced-motion`, bersihkan timer/observer.
9. **Satu momen gelap.** Public page tetap terang; CTA penutup boleh `slate-950` dengan satu halo amber. Dark adalah penutup, bukan default.
10. **Jangan menyalin.** Ambil polanya, bukan copy, logo, ilustrasi, atau foto SitusBisnis.

Resep lengkap (hero, numbered rail, sticky notes, marquee, dark CTA, FAQ, nav, mobile bar), daftar do/don't, dan checklist adopsi ada di [SIG-01 Warm Amber Editorial](./signature-taste-warm-amber.md). Token siap impor: [`assets/design-system-warm-amber.css`](../assets/design-system-warm-amber.css). Gaya berikutnya masuk ke [Style Library](./style-library.md) sebagai `SIG-02`, `SIG-03`, dst. lewat [template](./style-template.md). **Jangan mencampur dua signature style dalam satu halaman.**

> **Hukum di atas style:** [Open Layout Law](./open-layout-mobile-first.md) tetap berlaku. Signature style boleh mendefinisikan kartu, tapi tidak boleh dipakai sebagai alasan untuk mengotak-ngotakkan section, menumpuk card-in-card, atau memasang kartu mengambang `mx-4 rounded-2xl` di mobile.
