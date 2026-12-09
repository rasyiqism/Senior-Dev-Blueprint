# UX Interaction Design: Task Flow, Interaction States, Accessibility & Onboarding

Antarmuka gagal bukan karena warnanya salah. Ia gagal karena empat hal yang tidak terlihat di mockup:

1. **Alurnya tidak jelas** — pengguna tidak tahu harus mulai dari mana, apa langkah berikutnya, atau bagaimana kembali.
2. **Umpan baliknya bohong atau hilang** — tombol tidak bereaksi, aksi berhasil tanpa konfirmasi, loading tak berujung, error tanpa jalan keluar.
3. **Tidak bisa dipakai sebagian orang** — keyboard tidak bisa menjangkau, fokus hilang, pembaca layar tidak tahu apa yang berubah, kontras dan target sentuh di bawah ambang.
4. **Onboarding memblokir, bukan membantu** — tur wajib, modal berlapis, dan data contoh palsu yang harus dibersihkan sendiri.

Dokumen ini menetapkan **alur tugas, ritme umpan balik, kontrak aksesibilitas, dan first-run**—bukan warna, layout, atau token. Aturan visual ada di [UI/UX & Design Craft](./ui-ux-craft.md), layout di [Open Layout & Mobile-First](./open-layout-mobile-first.md), token di [Design System](./design-system.md), kepemilikan state dan form di [Frontend Architecture](./frontend-architecture.md), dan daftar komponen di [UI Consistency & Memory Law](./ui-consistency-memory.md).

---

## 1. Hukum Inti

1. **Satu layar, satu pekerjaan.** Setiap halaman menjawab satu pertanyaan: "apa yang bisa saya selesaikan di sini?" Jika ada dua tujuan setara, pecah jadi dua rute.
2. **Aksi primer terlihat tanpa scroll.** Di 390px, aksi utama harus muncul sebelum lipatan pertama atau di thumb zone yang tetap terlihat.
3. **Setiap aksi punya konsekuensi yang terlihat.** Klik → perubahan instan, atau status pending yang jelas, atau alasan kenapa tidak bisa.
4. **Jangan menebak niat pengguna.** Label tombol menyebut hasilnya ("Simpan", "Kirim", "Hapus"), bukan mekanismenya ("OK", "Proses", "Lanjutkan").
5. **Recognition over recall.** Pilihan yang relevan ditampilkan di tempat keputusan dibuat; pengguna tidak perlu mengingat kode, ID, atau langkah sebelumnya.
6. **Reversibel > konfirmasi.** Aksi yang bisa dibatalkan dieksekusi langsung + `Urungkan`. Konfirmasi hanya untuk yang permanen dan mahal.
7. **Kegagalan harus punya jalan keluar.** Setiap error menyebut apa yang gagal, apa yang harus dilakukan, dan menyediakan tombol untuk melakukannya.
8. **Kecepatan terasa, bukan diukur di dashboard.** Umpan balik < 100ms terasa instan; di atas 1 detik wajib ada progres; di atas 10 detik wajib bisa ditinggal.
9. **Aksesibilitas adalah bentuk interaksi, bukan tambahan.** Keyboard, fokus, label, kontras, dan target sentuh adalah bagian dari state komponen—bukan tugas terpisah di akhir.
10. **Onboarding adalah pekerjaan pertama yang berhasil**, bukan tur yang harus dilewati. Empty state dan data seed adalah onboarding yang sebenarnya.
11. **Jangan meminta izin sebelum perlu.** Izin notifikasi, lokasi, atau kamera diminta saat aksinya dipakai, disertai alasan satu baris.
12. **Setiap alur punya jalan pulang.** `Esc`, tombol kembali, breadcrumb (desktop), dan URL yang benar—pengguna tidak boleh terperangkap di layar tanpa keluar.

---

## 2. Task Flow & Information Architecture

### 2.1 Rumus tugas

Sebelum membuat komponen, tulis satu kalimat:

> **"Sebagai <peran>, saya ingin <hasil> supaya <alasan>, dan saya selesai ketika <bukti>."**

Contoh:

- ❌ "Halaman pesanan dengan tabel dan filter."
- ✅ "Sebagai admin, saya ingin menandai pesanan sudah dibayar supaya stok berkurang, dan saya selesai ketika status berubah dan stok terbarui."

"Bukti selesai" menentukan kriteria uji. Tanpa itu, UI hanya kumpulan field.

### 2.2 Kerangka alur wajib

Setiap alur tugas harus bisa digambar dalam lima simpul. Jika ada simpul yang hilang, alurnya belum selesai:

```text
Masuk (entry)
   │  dari mana pengguna datang? (nav, link, notifikasi, deep link, URL)
   ▼
Orientasi (orient)
   │  di mana saya? apa yang bisa dilakukan di sini? (judul, konteks, state)
   ▼
Aksi (act)
   │  satu aksi primer; field sesedikit mungkin; prefill dari konteks
   ▼
Umpan balik (feedback)
   │  pending → sukses/gagal, dengan bukti nyata (baris baru, status, nomor)
   ▼
Keluar / Pemulihan (exit)
      kembali ke daftar, lihat hasil, atau perbaiki error tanpa kehilangan input
```

Aturan per simpul:

| Simpul | Wajib ada | Dilarang |
| :--- | :--- | :--- |
| **Entry** | Judul halaman + satu aksi jelas; deep link yang membuka konteks yang sama | Layar kosong tanpa petunjuk, atau dashboard yang menuntut scroll untuk menemukan tugas |
| **Orientasi** | Nama entitas/konteks aktif; state saat ini (status, langkah ke berapa) | Breadcrumb bertumpuk di mobile; judul duplikat di header dan badan |
| **Aksi** | Field minimum, prefill dari konteks, validasi inline | Menanyakan ulang data yang sudah diketahui sistem |
| **Umpan balik** | Status pending, hasil sukses yang spesifik, error yang solutif | Toast "Berhasil" tanpa menyebut apa yang berhasil |
| **Keluar** | Jalan kembali yang jelas; hasil tetap terlihat | Redirect ke halaman netral tanpa penjelasan |

### 2.3 Peta alur (isi sebelum menulis UI)

Untuk setiap fitur, isi tabel ini di file map ([Codebase Structure & Modularity Law](./codebase-structure-modularity.md) §2):

| Kolom | Isi |
| :--- | :--- |
| **Tugas** | Satu kalimat rumus tugas di §2.1 |
| **Entry** | Rute + elemen pemicu (nav, tombol, tautan, notifikasi) |
| **Langkah** | Maksimal 3 langkah sebelum aksi utama; lebih dari itu, pecah alurnya |
| **Aksi primer** | Satu label, satu tombol |
| **Bukti sukses** | Apa yang berubah di layar (baris, status, angka, nomor referensi) |
| **Kegagalan** | Error yang mungkin + cara pulih (retry, edit, hubungi admin) |
| **Waktu** | Target waktu penyelesaian (mis. < 20 detik untuk tandai lunas) |
| **Ukuran** | Event yang dicatat (lihat §7) |

Jika kolom "Bukti sukses" tidak bisa diisi, fitur itu belum punya definisi selesai.

### 2.4 Navigasi & information architecture

- **Maksimal 5 tujuan utama** di nav primer (mobile bottom bar 5, sidebar 5–7 dengan pengelompokan). Lebih dari itu, kelompokkan atau pindahkan ke pencarian/pengaturan.
- **Label navigasi = kata benda yang dicari pengguna** ("Pesanan", "Produk", "Laporan"), bukan struktur internal ("Modul Transaksi").
- **Satu rute, satu tugas.** Jangan menumpuk beberapa domain ke satu halaman scroll raksasa ([UI/UX Craft](./ui-ux-craft.md) §3.0).
- **Tab = state di URL**, bukan `ref` lokal. Tab yang tidak bisa dibagikan adalah tab yang akan dilaporkan sebagai bug.
- **Kedalaman maksimal 3 level** dari nav utama. Level ke-4 berarti IA perlu diratakan.
- **Kembali harus aman.** Tombol back tidak boleh membuang draft tanpa peringatan, dan tidak boleh mengarah ke halaman yang sudah tidak relevan (mis. setelah submit).
- **Pencarian mengalahkan menu dalam.** Jika pengguna tahu nama objeknya, sediakan pencarian langsung (`Cmd+K` / ikon cari) daripada memaksa menelusuri hierarki.

### 2.5 Anggaran friksi

Friksi bukan selalu buruk. Tempatkan hanya di titik berisiko:

| Situasi | Friksi yang benar | Friksi yang salah |
| :--- | :--- | :--- |
| Hapus data permanen | Dialog konfirmasi + ketik nama entitas | Modal "Yakin?" untuk setiap klik |
| Kirim uang / bayar | Ringkasan nominal + konfirmasi | Form 3 langkah untuk nominal yang sudah dipilih |
| Ubah pengaturan langka | Form terpisah / modal | Wizard multi-langkah dengan progres |
| Aksi reversibel | Langsung + `Urungkan` | Konfirmasi pop-up |
| Isi form panjang | Simpan draft otomatis | Peringatan "perubahan akan hilang" setiap navigasi |

Aturan: **friksi ditambahkan untuk mencegah kerugian, bukan untuk menunjukkan bahwa sistem serius.**

---

## 3. Interaction States & Feedback Lifecycle

Matriks state per komponen ada di [UI Consistency & Memory Law](./ui-consistency-memory.md) §7. Bagian ini mengatur **transisi antar-state dan ritme umpan balik**—hal yang membuat state terasa benar, bukan sekadar ada.

### 3.1 Tiga pertanyaan pengguna setiap aksi

Setelah setiap interaksi, pengguna harus bisa menjawab tanpa menebak:

1. **Apa yang baru saja terjadi?** (klik terdaftar)
2. **Apakah berhasil?** (bukti, bukan asumsi)
3. **Apa berikutnya?** (jalan lanjut atau pulih)

Jika salah satu tidak terjawab dalam 1 detik, state-nya belum lengkap.

### 3.2 Anggaran waktu umpan balik

| Durasi | Persepsi | Yang wajib ada |
| :--- | :--- | :--- |
| **0–100ms** | Instan | Perubahan visual langsung: `active:scale`, highlight baris, checkbox tercentang |
| **100–300ms** | Cepat | Optimistic update atau indikator halus (spinner di tombol, bukan overlay layar) |
| **300ms–1s** | Terasa | Status pending eksplisit: tombol `Menyimpan…` + nonaktif, skeleton di area data |
| **1–10s** | Lama | Progres yang bisa dibaca (persentase, langkah, jumlah item), tetap bisa dibatalkan |
| **>10s** | Sangat lama | Jadikan background job + notifikasi hasil; jangan tahan pengguna di layar ([Background Jobs](./background-jobs-queue.md)) |

Aturan tambahan:

- **Jangan tampilkan spinner di bawah 300ms**—kilatan spinner lebih buruk daripada tidak ada.
- **Jangan pernah menampilkan progress palsu** (bar yang berhenti di 90%). Jika tidak tahu progres, pakai indikator tak tentu + teks tahap.
- **Indikator harus proporsional dengan area yang berubah.** Muat ulang satu baris bukan alasan memblokir seluruh halaman.

### 3.3 Siklus aksi async

```text
idle ──klik──▶ pending ──sukses──▶ success ──▶ (kembali ke idle / pindah konteks)
                 │
                 └──gagal──▶ error ──retry──▶ pending
                              └──edit──▶ idle (input dipertahankan)
```

Kontrak per state:

| State | Yang tampil | Yang dikunci | Yang diumumkan |
| :--- | :--- | :--- | :--- |
| `idle` | Aksi aktif | — | — |
| `pending` | Label progres (`Menyimpan…`), spinner kecil, `aria-busy="true"` | Tombol yang sama (guard klik ganda), bukan seluruh form | `aria-live="polite"` bila > 1s |
| `success` | Bukti spesifik: baris baru, status berubah, nomor referensi, toast singkat | — | `role="status"` |
| `error` | Pesan di konteks + aksi pulih (Coba lagi / Perbaiki) | Hanya aksi yang gagal; input tetap | `role="alert"` |

Implementasi guard double-submit dan state machine form ada di [Frontend Architecture](./frontend-architecture.md) §6.3.

### 3.4 Skeleton, spinner, atau progres?

| Situasi | Pilihan benar | Alasan |
| :--- | :--- | :--- |
| Muat data pertama kali, layout diketahui | **Skeleton** dengan aspek rasio sama | Menjaga layout, mencegah CLS |
| Muat ulang data yang sudah tampil | Indikator halus di header/tombol (`refresh` berputar) | Jangan hapus konten yang sudah berguna |
| Aksi singkat (< 1s) | State pada tombol | Area lain tidak boleh berkedip |
| Proses panjang berlapis (upload, impor) | **Progres + tahap** ("Mengunggah 3/12") | Pengguna tahu masih berjalan |
| Pencarian saat mengetik | Hasil lama meredup + indikator kecil | Jangan skeleton di setiap ketikan |

Skeleton wajib **menyerupai bentuk akhir** (jumlah baris, tinggi, lebar kolom). Skeleton generik yang berbeda dari konten asli justru menambah lompatan layout.

### 3.5 Disabled, read-only, atau disembunyikan?

| Kondisi | Perlakuan | Catatan |
| :--- | :--- | :--- |
| Aksi belum valid (form belum lengkap) | **Disabled** + alasan terlihat (field yang kurang, bukan tooltip misterius) | Jangan disable tanpa menjelaskan |
| Aksi tidak diizinkan peran | **Sembunyikan** jika memang bukan tugasnya; **disabled + alasan** jika keberadaannya penting untuk dipahami | Keamanan tetap di server ([Auth & RBAC](./auth-rbac-session.md)) |
| Data milik sistem | **Read-only** dengan tampilan jelas (bukan input abu-abu) | Read-only ≠ disabled |
| Aksi sedang berjalan | **Disabled sementara** dengan label progres | Bukan menghilang |
| Fitur belum ada | **Jangan tampilkan** | Dead affordance dilarang ([UI/UX Craft](./ui-ux-craft.md) §2.13) |

### 3.6 Aksi destruktif & reversibel

- **Reversibel** (arsip, sembunyikan, pindahkan): eksekusi langsung, tampilkan `Urungkan` selama 5–8 detik, dan beri jalan yang sama di tempat lain setelah toast hilang.
- **Permanen** (hapus akun, hapus data bertransaksi): konfirmasi yang menyebut **objeknya** ("Hapus 3 pesanan?"), bukan "Apakah Anda yakin?"; minta konfirmasi tambahan hanya untuk kerugian besar (ketik nama, centang pernyataan).
- **Berisiko finansial**: tampilkan ringkasan sebelum eksekusi, tanpa optimistic update ([Frontend Architecture](./frontend-architecture.md) §3.2).
- **Jangan memakai `window.confirm`/`alert`** untuk apa pun yang menjadi bagian alur utama—tidak bisa digayakan, tidak bisa diakses dengan baik, dan memblokir seluruh tab.

### 3.7 Overlay, fokus, dan blocking

- **Loading tidak memblokir** kecuali aksi memang tidak boleh didahului (pembayaran). Blokir dengan overlay hanya jika ada risiko duplikasi.
- **Modal/sheet wajib**: `role="dialog"`, `aria-modal="true"`, label dari judul, fokus masuk ke elemen pertama yang bermakna, `Esc` menutup (kecuali proses destruktif berjalan), fokus kembali ke pemicu saat ditutup.
- **Jangan menumpuk overlay** (dialog di atas dialog di atas toast). Jika butuh dua tingkat, desainnya salah.
- **Toast tidak boleh jadi satu-satunya sumber informasi penting.** Error yang butuh tindakan harus menetap di konteks.

---

## 4. Accessibility Operasional

Target minimum: **WCAG 2.2 AA**. Aksesibilitas di sini bersifat operasional—hal yang harus ditulis di kode, bukan pernyataan niat.

### 4.1 Keyboard: jalur lengkap tanpa mouse

Setiap alur yang bisa diselesaikan dengan mouse harus bisa diselesaikan dengan keyboard:

- **Urutan tab mengikuti urutan visual dan makna.** Jangan memakai `tabindex` positif; atur urutan dengan struktur DOM.
- **Fokus selalu terlihat.** `focus-visible:outline-2 focus-visible:outline-offset-2`; dilarang `outline: none` tanpa pengganti.
- **Fokus tidak boleh tersembunyi di balik sticky header/bottom bar** (WCAG 2.4.11). Beri `scroll-margin-top` setinggi header.
- **`Esc` menutup** dialog, sheet, dropdown, dan mode seleksi.
- **Shortcut hanya dengan modifier** (`Cmd/Ctrl+K`, `Cmd+S`), tidak pernah satu huruf telanjang saat fokus di input.
- **Skip link** ke konten utama sebagai elemen pertama yang difokus.
- **Komponen komposit** (tab, menu, toolbar) memakai satu titik tab + panah (`roving tabindex`), bukan setiap item jadi tab stop.

```html
<!-- Skip link: terlihat saat fokus, bukan disembunyikan permanen -->
<a
  href="#main"
  class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50
         focus:rounded-md focus:bg-slate-950 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
>
  Lompat ke konten
</a>
<main id="main" tabindex="-1">…</main>
```

```ts
// Dialog: simpan pemicu, pindahkan fokus, kembalikan saat tutup
const previouslyFocused = document.activeElement as HTMLElement | null

function openDialog(el: HTMLElement) {
  previouslyFocused?.setAttribute('data-return-focus', '')
  el.querySelector<HTMLElement>('[data-autofocus]')?.focus()
}

function closeDialog() {
  previouslyFocused?.focus()
}
```

### 4.2 Semantik sebelum ARIA

| Kebutuhan | Elemen benar | Dilarang |
| :--- | :--- | :--- |
| Navigasi | `<a href>` | `<div onclick>` |
| Aksi | `<button type="button">` | `<a href="#">` untuk aksi |
| Form | `<form>` + `<label for>` | Placeholder sebagai label |
| Judul seksi | `<h2>`/`<h3>` berurutan | `<div class="text-xl font-bold">` |
| Tabel data | `<table>` + `<th scope>` + `<caption>` | Grid `div` untuk data tabular |
| Status | `role="status"` / `role="alert"` | Warna saja |

Aturan: **ARIA hanya untuk hal yang tidak bisa diungkapkan HTML.** `role="button"` pada `div` tanpa handler keyboard adalah bug, bukan aksesibilitas.

### 4.3 Pengumuman pembaca layar

- **Perubahan dinamis** (toast, hasil simpan, error form) diumumkan lewat live region: `role="status"` untuk info, `role="alert"` untuk error.
- **Satu live region per halaman** untuk pesan sistem; jangan membuat live region baru setiap notifikasi.
- **`aria-busy="true"`** pada area yang memuat ulang, dan hapus setelah selesai.
- **Ikon dekoratif** `aria-hidden="true"`; ikon yang menjadi satu-satunya label tombol wajib punya `aria-label`.
- **Error form**: `aria-invalid="true"` + `aria-describedby` ke pesan error, dan fokus pindah ke field invalid pertama ([Frontend Architecture](./frontend-architecture.md) §6.4).
- **Gambar konten** punya `alt` yang menjelaskan tujuan, bukan nama file; gambar dekoratif `alt=""`.

```html
<!-- Toast: satu live region, pesan diganti, bukan ditumpuk -->
<div role="status" aria-live="polite" class="sr-only" data-toast-region></div>
```

### 4.4 Kontras, ukuran target, dan zoom

| Aturan | Ambang | Catatan |
| :--- | :--- | :--- |
| Teks normal | ≥ 4.5:1 | Termasuk placeholder dan teks sekunder |
| Teks besar (≥ 24px atau 18.66px bold) | ≥ 3:1 | — |
| Batas komponen & ikon fungsional | ≥ 3:1 | Terhadap latar bersebelahan |
| Fokus | ≥ 3:1 terhadap sekitarnya | Harus terlihat di light & dark |
| Target sentuh (web) | ≥ 24×24px (WCAG 2.2), **standar kita 44×44px** | Jarak antar-target ≥ 8px |
| Jarak target kecil | Boleh < 24px jika ada jarak ≥ 24px ke target lain | Kebijakan exception 2.5.8 |
| Zoom teks 200% | Tanpa kehilangan konten/fungsi | Uji di 390px + zoom |
| Reflow 320px | Tanpa scroll horizontal | Kecuali tabel/rail yang disengaja |

Kontras diukur, bukan dikira. Periksa pasangan token yang benar-benar dipakai di [Design System](./design-system.md), termasuk teks di atas tint dan tombol disabled (disabled dikecualikan dari WCAG, tetapi tetap harus terbaca sebagai "tidak aktif", bukan tak terlihat).

### 4.5 Gerak, waktu, dan sensorik

- Hormati `prefers-reduced-motion`: matikan parallax, marquee, dan animasi masuk; sisakan transisi opasitas singkat.
- Tidak ada konten yang berkedip > 3 kali per detik.
- Tidak ada batas waktu yang tidak bisa diperpanjang untuk tugas inti (sesi habis harus memberi peringatan + opsi lanjut).
- **Drag & drop wajib punya alternatif tombol** (WCAG 2.5.7)—mis. "Pindahkan ke atas" di menu item.
- Autentikasi tidak boleh mengandalkan tes kognitif/ingatan (WCAG 3.3.8)—dukung password manager, jangan blokir paste.

### 4.6 Larangan aksesibilitas

| Larangan | Akibat |
| :--- | :--- |
| `outline: none` tanpa pengganti | Pengguna keyboard kehilangan posisi |
| `onclick` pada `div` tanpa `role`/keyboard | Tidak bisa dioperasikan |
| Placeholder sebagai satu-satunya label | Hilang saat mengetik, tidak dibaca dengan baik |
| Error hanya warna merah | Tidak terbaca buta warna/pembaca layar |
| `aria-label` menimpa teks yang sudah jelas | Label ganda membingungkan |
| Live region untuk setiap update kecil | Pembaca layar dibanjiri |
| Modal tanpa focus trap & restore | Fokus kabur ke belakang layar |
| Autofocus pada halaman penuh | Melewati konteks; hanya untuk dialog/field pertama form pendek |
| Teks dalam gambar | Tidak bisa di-zoom/dibaca |
| `user-scalable=no` | Melanggar zoom |

---

## 5. Onboarding & First-Run

### 5.1 Prinsip

Onboarding yang baik adalah **pekerjaan pertama yang berhasil**, bukan penjelasan sebelum bekerja. Urutan prioritas:

1. **Kosong yang mengarahkan** — empty state menjelaskan nilai + satu aksi.
2. **Data nyata yang cukup** — seed demo yang bisa dihapus, bukan data palsu di komponen.
3. **Panduan di tempat** — tooltip/help satu baris saat field membingungkan.
4. **Tur opsional** — hanya jika produk benar-benar tidak bisa dipahami dari layar; selalu bisa dilewati dan tidak muncul lagi.

### 5.2 Empty state sebagai onboarding

Empty state bukan hiasan. Ia harus menjawab: apa ini, kenapa kosong, dan apa langkah pertama.

| Bagian | Isi | Contoh |
| :--- | :--- | :--- |
| Judul | Keadaan, bukan maaf | "Belum ada pesanan" |
| Penjelasan | Satu kalimat sebab/akibat | "Pesanan dari toko Anda akan muncul di sini." |
| Aksi primer | Satu langkah yang bisa langsung dilakukan | "Buat pesanan" / "Hubungkan toko" |
| Aksi sekunder | Dokumentasi/contoh, maksimal satu | "Lihat contoh" |
| Ilustrasi | Opsional, netral, tanpa karakter merengek | Ikon garis tunggal |

Bedakan tiga keadaan yang sering dicampur:

| Keadaan | Penyebab | Pesan | Aksi |
| :--- | :--- | :--- | :--- |
| **Empty** | Belum ada data | "Belum ada produk" | Buat produk pertama |
| **No result** | Filter/pencarian tidak cocok | "Tidak ada hasil untuk \"kaos\"" | Hapus filter / ubah kata kunci |
| **Error** | Gagal memuat | "Produk gagal dimuat" | Coba lagi / hubungi admin |

Menampilkan empty state saat request gagal adalah kebohongan yang membuat pengguna membuat data duplikat.

### 5.3 Progressive disclosure

- Tampilkan **field wajib** dulu; field lanjutan di balik "Opsi lain" yang bisa dibuka.
- Jangan menyembunyikan informasi yang mengubah keputusan (harga, biaya, tenggat).
- Pengaturan langka dipindah ke modal/halaman terpisah ([UI/UX Craft](./ui-ux-craft.md) §8.B), bukan ditumpuk di atas tabel kerja.
- Setiap kali menyembunyikan sesuatu, pastikan ada jalur yang bisa ditemukan tanpa menebak.

### 5.4 Permission priming

- Minta izin **saat fitur dipakai**, bukan saat aplikasi dibuka.
- Jelaskan manfaat satu baris sebelum prompt browser: "Aktifkan notifikasi agar pesanan baru langsung terlihat."
- Jika ditolak, jangan mengulang prompt; sediakan pengaturan manual dan tetap bisa bekerja.
- Jangan meminta izin yang tidak dipakai alur saat itu.

### 5.5 Data contoh & seed

- Data demo **hanya dari skrip seed**, deterministik dan bisa dihapus ([Seed-First Data Law](./seed-first-law.md)).
- Dilarang `items.length ? items : DEMO` sebagai pengganti empty state.
- Jika menyediakan "isi contoh", beri label jelas dan tombol hapus; jangan mencampur dengan data pengguna.
- Setelah pengguna punya data nyata, onboarding checklist hilang dengan sendirinya—bukan menetap sebagai dekorasi.

### 5.6 Checklist adopsi (opsional, non-blocking)

Jika produk butuh beberapa langkah untuk "aktif", tampilkan checklist ringkas di beranda:

- Maksimal 4 langkah, masing-masing satu aksi.
- Menunjukkan progres nyata (dihitung dari data, bukan `localStorage` yang bisa basi).
- Bisa ditutup permanen; tidak muncul kembali setelah selesai.
- Dilarang menjadi modal yang memblokir pekerjaan.

### 5.7 Anti-pattern onboarding

| Anti-pattern | Akibat | Ganti dengan |
| :--- | :--- | :--- |
| Tur 5 langkah wajib sebelum bisa klik | Pengguna kabur | Empty state + tooltip kontekstual |
| Modal "Selamat datang" di setiap login | Mengganggu | Tampilkan sekali, bisa ditutup |
| Data palsu yang tidak bisa dihapus | Merusak laporan | Seed berlabel + tombol reset |
| Meminta 6 izin saat aplikasi dibuka | Ditolak semua | Priming saat fitur dipakai |
| Video onboarding sebagai satu-satunya panduan | Tidak bisa dipindai | Teks 3 baris + tautan |
| Menyembunyikan fitur inti di balik tur | Tidak ditemukan | Nav jelas + pencarian |

---

## 6. Pesan Sistem: Empty, Error, Sukses, Konfirmasi

Standar ringkas kata ada di [UI/UX Craft](./ui-ux-craft.md) §5. Bagian ini mengatur **isi pesannya**.

### 6.1 Formula pesan error

> **Apa yang gagal + kenapa (jika diketahui) + apa yang harus dilakukan.**

| ❌ Buruk | ✅ Baik |
| :--- | :--- |
| "Terjadi kesalahan" | "Pesanan gagal disimpan. Koneksi terputus—periksa jaringan lalu coba lagi." |
| "Invalid input" | "Email belum lengkap. Contoh: nama@toko.id" |
| "Error 500" (mentah ke pengguna) | "Server sedang bermasalah. Coba lagi dalam beberapa menit. Kode: 500." |
| "Unauthorized" | "Sesi Anda berakhir. Masuk lagi untuk melanjutkan." |
| "Stok tidak cukup" | "Stok tersisa 2, Anda meminta 5. Kurangi jumlah atau pilih varian lain." |

Aturan:

- Sebut **objek dan aksinya**, bukan kode internal.
- Jangan menyalahkan pengguna ("Anda salah mengisi"); sebutkan apa yang dibutuhkan.
- Sertakan kode/`requestId` untuk error tak terduga agar bisa dilaporkan ([Observability](./observability.md)).
- Jangan pernah menampilkan stack trace, SQL, atau pesan internal.
- Error yang bisa diperbaiki di tempat harus menyediakan kontrolnya (field, tombol, tautan).

### 6.2 Pesan sukses

- Sebut hasil spesifik: "Pesanan #1042 ditandai lunas", bukan "Berhasil".
- Jika ada langkah berikutnya yang wajar, tawarkan sekali (lihat pesanan / buat lagi), jangan memaksa.
- Sukses yang terlihat di layar (status berubah) tidak perlu toast tambahan—hindari konfirmasi ganda.

### 6.3 Konfirmasi

- Judul = pertanyaan spesifik dengan objek: "Hapus 3 pesanan?"
- Badan = konsekuensi nyata: "Riwayat pembayaran tetap tersimpan. Tindakan ini tidak bisa dibatalkan."
- Tombol = kata kerja yang sama dengan judul ("Hapus"), bukan "Ya"/"OK".
- Tombol destruktif berwarna rose dan **bukan** default fokus untuk aksi berisiko.
- Untuk aksi reversibel, jangan pakai konfirmasi—pakai undo.

### 6.4 Nada bicara

- Tenang, langsung, tanpa bersalah dan tanpa bercanda.
- Bahasa pengguna, bukan bahasa database (`tagihan`, bukan `invoice_record`).
- Konsisten: satu istilah untuk satu konsep di seluruh aplikasi dan locale ([Modular i18n](./modular-i18n.md)).
- Jangan memakai tanda seru, huruf kapital penuh, atau emoji di pesan sistem.

---

## 7. Review & Pengukuran UX

### 7.1 Heuristic walkthrough (sebelum rilis)

Jalankan alur utama sebagai pengguna baru, di 390px dan desktop, dengan keyboard saja:

| # | Pertanyaan | Lulus jika |
| :--- | :--- | :--- |
| 1 | Bisakah tugas utama diselesaikan tanpa scroll mencari tombol? | Aksi primer terlihat |
| 2 | Apakah jelas apa yang terjadi setelah setiap klik? | Ada umpan balik < 300ms |
| 3 | Bisakah seluruh alur diselesaikan dengan keyboard? | Fokus terlihat, urutan masuk akal, `Esc` bekerja |
| 4 | Apakah error menyebut langkah perbaikan? | Ada aksi pulih di layar |
| 5 | Apakah data kosong, kosong-karena-filter, dan gagal dibedakan? | Tiga tampilan berbeda |
| 6 | Apakah pengguna bisa membatalkan aksi yang salah? | Undo atau konfirmasi sesuai risiko |
| 7 | Apakah draft hilang saat navigasi/refresh? | Ada peringatan atau draft tersimpan |
| 8 | Apakah izin diminta saat dibutuhkan? | Prompt kontekstual |
| 9 | Apakah teks tetap terbaca saat zoom 200%? | Tidak ada konten terpotong |
| 10 | Apakah pengguna tahu harus ke mana setelah selesai? | Ada langkah berikutnya/jalan kembali |

### 7.2 Metrik yang layak dicatat

Catat event di batas tugas, bukan setiap klik:

| Metrik | Definisi | Kenapa |
| :--- | :--- | :--- |
| **Task completion** | Persentase alur yang mencapai bukti sukses | Mengukur kegagalan nyata |
| **Time to complete** | Median waktu dari entry ke sukses | Menemukan langkah berlebih |
| **Error rate per langkah** | Error validasi/server per field | Menemukan label/validasi membingungkan |
| **Abandonment** | Keluar sebelum sukses | Menemukan friksi |
| **Retry rate** | Percobaan ulang setelah gagal | Mengukur kualitas pesan error |
| **Empty-state action rate** | Klik aksi dari layar kosong | Mengukur onboarding |

Aturan: **jangan mengukur tanpa tindakan.** Setiap metrik punya pemilik dan ambang; jika tidak, hapus event-nya. Jangan mencatat PII di event ([Observability](./observability.md)).

### 7.3 Uji dengan pengguna nyata (ringan)

- 3–5 orang per putaran cukup untuk menemukan masalah besar.
- Beri tugas, bukan instruksi: "Tandai pesanan ini lunas", bukan "klik tombol di kanan atas".
- Catat di mana mereka berhenti, bukan pendapat mereka tentang warna.
- Perbaiki satu masalah terbesar, ulangi—jangan menampung 30 temuan lalu tidak mengubah apa pun.

---

## 8. Anti-Pattern

| Anti-pattern | Akibat | Ganti dengan |
| :--- | :--- | :--- |
| Aksi primer di bawah lipatan / tersembunyi di menu | Tugas tidak ditemukan | Aksi di header/thumb zone |
| Tombol tanpa state pending | Double submit, data ganda | `isSubmitting` + guard |
| Toast "Berhasil" tanpa objek | Pengguna tidak yakin | Sebut hasil spesifik |
| Empty state saat request gagal | Pengguna membuat data duplikat | Bedakan empty/no-result/error |
| Spinner seluruh layar untuk aksi kecil | Terasa lambat dan memblokir | State pada tombol/area terkait |
| Konfirmasi untuk setiap aksi | Pengguna jadi klik "Ya" otomatis | Undo untuk aksi reversibel |
| Tur wajib sebelum bisa bekerja | Pengguna kabur | Empty state + bantuan kontekstual |
| Izin diminta di awal | Ditolak massal | Priming saat fitur dipakai |
| `div` klik-able tanpa keyboard | Tidak bisa diakses | `<button>`/`<a>` |
| Error hanya toast | Hilang sebelum dibaca | Error menetap per field + banner |
| Filter di `ref` lokal | Tidak bisa dishare/refresh | URL state |
| Wizard 5 langkah untuk form 4 field | Friksi tanpa manfaat | Satu halaman + section |
| Fokus hilang setelah modal tutup | Keyboard user tersesat | Restore fokus ke pemicu |
| Label tombol "OK"/"Proses" | Tidak jelas hasilnya | Kata kerja hasil ("Simpan") |
| Data contoh palsu permanen | Laporan dan kepercayaan rusak | Seed berlabel + reset |

---

## 9. Checklist Definition of Done

**Alur**

- [ ] Tugas ditulis dalam satu kalimat + bukti selesai.
- [ ] Peta alur terisi: entry, langkah (≤3), aksi primer, bukti sukses, jalur gagal.
- [ ] Aksi primer terlihat di 390px tanpa scroll mencari.
- [ ] Ada jalan kembali/pulang yang jelas; back tidak membuang draft tanpa peringatan.

**State & umpan balik**

- [ ] Setiap aksi async punya `idle → pending → success | error` dan guard klik ganda.
- [ ] Loading, empty, no-result, error, unauthorized, dan success dibedakan dan diuji.
- [ ] Umpan balik < 300ms untuk aksi cepat; progres untuk > 1s; background job untuk > 10s.
- [ ] Skeleton menyerupai bentuk akhir; tanpa spinner kilat < 300ms.
- [ ] Aksi reversibel memakai undo; aksi permanen memakai konfirmasi spesifik.
- [ ] Disabled selalu punya alasan terlihat; fitur belum jadi tidak ditampilkan.

**Aksesibilitas**

- [ ] Seluruh alur selesai dengan keyboard; fokus terlihat dan tidak tertutup sticky bar.
- [ ] Elemen interaktif memakai elemen semantik yang benar (bukan `div onclick`).
- [ ] Form: label terhubung, `aria-invalid` + `aria-describedby`, fokus ke error pertama.
- [ ] Dialog/sheet: `role="dialog"`, fokus masuk, `Esc`, fokus kembali ke pemicu.
- [ ] Perubahan dinamis diumumkan lewat satu live region; ikon dekoratif `aria-hidden`.
- [ ] Kontras teks ≥ 4.5:1, batas/ikon ≥ 3:1, target sentuh ≥ 44px (jarak ≥ 8px).
- [ ] Teks tetap terbaca pada zoom 200% dan tanpa scroll horizontal di 320px.
- [ ] `prefers-reduced-motion` dihormati; tidak ada batas waktu tak berperpanjang; paste tidak diblokir.

**Onboarding**

- [ ] Empty state menjelaskan nilai + satu aksi; bukan data palsu.
- [ ] Data demo hanya dari seed berlabel, bisa dihapus.
- [ ] Izin diminta saat fitur dipakai, dengan alasan; penolakan tidak memblokir.
- [ ] Tidak ada tur/modal pembuka yang memblokir pekerjaan; panduan bisa dilewati.
- [ ] Checklist adopsi (bila ada) berbasis data nyata, bisa ditutup, hilang saat selesai.

**Verifikasi**

- [ ] Walkthrough 10 pertanyaan §7.1 dijalankan di 390px + desktop, keyboard saja.
- [ ] Tampilan kosong/error/gagal diuji dengan jaringan dimatikan dan filter tanpa hasil.
