# Rasyiqi Signature Style Library

This skill has two visual layers:

1. **Neutral foundation** — [`design-system.md`](./design-system.md) and [`ui-ux-craft.md`](./ui-ux-craft.md): tokens, spacing, radius, accessibility, anti-slop, and layout laws that apply to all projects.
2. **Signature styles** — named visual systems with strong character, selected per brief. Each style is a complete package: palette, typography, layout, hero, sections, components, motion, and checklist.

**Law that binds all styles:** [Open Layout & Mobile-First App Law](./open-layout-mobile-first.md). No signature style may justify card-wrapped sections, card-in-card, floating cards on a gray canvas, or non-full-edge mobile. Style controls *feel*; this law controls *structure*.

**Style application memory:** [UI Consistency & Memory Law](./ui-consistency-memory.md). The selected style is recorded in `docs/ui-manifest.json` (`design.style`, `design.tokensFile`, `design.radiusCeiling`), along with components and pages already built.

**SitusBisnis is `SIG-01`.** This style is not the default for every project. Other projects may use a different style, or stay on the neutral foundation when the brief does not need a specific character.

**Style catalog (reference-only):** [`style-catalog.md`](./style-catalog.md) contains 100 combinative anti-slop styles (card grammar + section rhythm + micro-UI) for quick exploration/selection. This catalog is intentionally less detailed than `SIG-01`.

---

## 1. Selection Rules

- **One page, one style.** Do not mix two signature styles in one product. Mixing produces a page with no identity.
- **Choose by brief, not taste.** Read "When to use" and "Not for" in the style doc before choosing.
- **Need quick variation?** Open [Style Catalog](./style-catalog.md), pick 1 style closest to the brief, then combine its modules (card/section/micro-UI) consistently. Catalog = reference; not a license to build a mixed-up moodboard.
- **Nothing fits?** Use the neutral foundation. Do not force `SIG-01` onto every brief.
- **Client brand wins over color.** If a client has their own logo/colors, brand colors may be overridden; the style's layout, typography, radius, and motion laws still apply.
- **Style is not just a color theme.** It governs composition, section rhythm, hero shape, and how elements move.
- **New styles enter the registry.** Do not patch a new style into the `SIG-01` doc; create its own doc and CSS tokens.

---

## 2. Registry

| ID | Style | Rasa | Cocok untuk | Token | Dokumen | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SIG-01** | **Warm Amber Editorial** | Hangat, editorial, jujur, lokal, terpercaya | Platform commerce/SaaS, creator economy, storefront builder, dashboard fintech-adjacent | [`design-system-warm-amber.css`](../assets/design-system-warm-amber.css) | [`signature-taste-warm-amber.md`](./signature-taste-warm-amber.md) | **Active (personal/detailed)** |
| SIG-02 | *Reserved* | — | — | — | Tambah lewat [template](./style-template.md) | Empty |
| SIG-03 | *Reserved* | — | — | — | Tambah lewat [template](./style-template.md) | Empty |

> **Butuh pilihan cepat tanpa membuat spec penuh?** Pakai [Style Catalog (100 kombinatif, reference-only)](./style-catalog.md). Katalog itu menu arah visual; bukan gaya personal sedetail `SIG-01`. Kalau satu opsi katalog dipakai serius/berulang, promosikan menjadi `SIG-xx` dengan template + token sendiri.

Aturan ID:
- Format `SIG-XX`, dua digit, naik dan tidak pernah dipakai ulang.
- Style yang dihentikan ditandai `Deprecated`, bukan dihapus, agar proyek lama tetap punya rujukan.
- Nama file mengikuti slug: `signature-taste-<slug>.md` dan `design-system-<slug>.css`.

---

## 3. Anatomi Must Sebuah Style

Setiap dokumen style harus punya bagian berikut, dalam urutan ini:

1. **Metadata** — ID, nama, versi, sumber, status, file token.
2. **When to use / Not for** — batas pemakaian yang jujur.
3. **Signature laws** — 8–12 hukum yang tidak boleh dilanggar.
4. **Palette & tokens** — brand, netral, semantik, pastel pendukung, shadow.
5. **Typography** — face, skala, weight, aturan mono.
6. **Layout skeleton** — public page dan app workspace, rail/container, chrome. Must patuh pada [Open Layout Law](./open-layout-mobile-first.md): full-edge di mobile, hairline sebagai pemisah default, tanpa pulau kartu.
7. **Hero recipe** — layer, komposisi, entrance, anti-pattern.
8. **Section recipes** — 3–6 pola section yang bisa diulang.
9. **Component recipes** — tombol, input, kartu, badge, nav, ikon.
10. **Motion budget** — durasi, easing, loop, reduced motion.
11. **Responsive rules** — 390 / 768 / 1024 / 1440, touch target.
12. **Performance habits** — font, LCP, lazy mount, CLS.
13. **Do / Don't** — daftar pendek dan tegas.
14. **Adoption checklist** — pertanyaan ya/tidak sebelum halaman dianggap selesai.
15. **Source notes** — dari mana gaya diekstrak dan apa yang sengaja dipertajam.

Tanpa bagian ini, sebuah "gaya" hanya menjadi kumpulan warna yang mudah dipalsukan.

---

## 4. Cara Menambah Gaya Baru

1. **Ambil ID berikutnya** dari registry (`SIG-02`, `SIG-03`, dst.).
2. **Salin** [`style-template.md`](./style-template.md) menjadi `references/signature-taste-<slug>.md`.
3. **Ekstrak dari sumber nyata** — kode, screenshot, atau produk yang benar-benar ada. Tulis polanya, bukan menyalin asetnya.
4. **Buat token CSS** di `assets/design-system-<slug>.css`, prefix kelas yang unik (`wa-` untuk Warm Amber). Jangan menimpa token fondasi secara global tanpa scope.
5. **Isi registry** di dokumen ini: ID, rasa, kecocokan, token, dokumen, status.
6. **Tautkan dari `SKILL.md`** di Quick Navigation dan Pillar II.
7. **Tambah eval** di `evals/evals.json` yang menguji pemilihan gaya dan hukum intinya.
8. **Jalankan validator**:
   ```bash
   bun scripts/validate-skill.ts
   ```
9. **Catat penyelarasan** — jika sumber memakai pola yang melanggar hukum skill (misal violet, radius besar, emoji), tulis penggantinya di Source Notes.

---

## 5. Batas Antara Style dan Brand

| Lapis | Contoh | Boleh diubah klien? |
| :--- | :--- | :--- |
| **Fondasi skill** | Aksesibilitas, anti-slop, spacing grid, radius konsentris, tipografi mono untuk data | Tidak |
| **Signature style** | Komposisi hero, ritme section, bentuk kartu, motion, palet pendukung | Hanya lewat token resmi style |
| **Brand klien** | Logo, warna primer, foto produk, nama dagang | Ya, selama kontras dan hierarki tetap |

Jika brand klien bentrok dengan style, ubah **accent**-nya, jangan bongkar layout dan motion. Contoh: `SIG-01` dengan brand hijau tetap memakai hairline rail, hero type-led, dan radius 8px, hanya warna amber diganti hijau brand.

---

## 6. Gaya yang Sudah Ada

### SIG-01 — Warm Amber Editorial (SitusBisnis)

- **Rasa:** hangat, editorial, jujur, lokal, terpercaya.
- **Inti:** slate untuk struktur, amber untuk nyawa; hairline rail; radius 8px; hero type-led; angka mono; motion 1–2px.
- **Cocok:** platform commerce/SaaS, creator economy, storefront builder, dashboard fintech-adjacent, produk yang ingin terasa "dibuat untuk pasar Indonesia".
- **Tidak cocok:** brand mewah gelap, produk gaming neon, portofolio seni eksperimental, atau brief yang secara eksplisit meminta arah visual lain.
- **Dokumen:** [`signature-taste-warm-amber.md`](./signature-taste-warm-amber.md)
- **Token:** [`design-system-warm-amber.css`](../assets/design-system-warm-amber.css)

Gaya berikutnya cukup ditambahkan sebagai `SIG-02` dan seterusnya. Jangan mengubah `SIG-01` untuk mengakomodasi gaya baru.
