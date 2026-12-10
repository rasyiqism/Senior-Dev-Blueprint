# Style Catalog — 100 Kombinatif (Reference Only)

Katalog ini adalah **referensi pilihan gaya** (bukan spesifikasi personal sedetail `SIG-01`). Tujuannya memberi arah visual yang beragam, kreatif, dan kombinatif tanpa jatuh ke pola generik/slop.

> **Cara pakai:** pilih **1 gaya utama** per proyek/halaman, lalu kunci pendampingnya. Jika gaya dipakai serius/berulang, promosikan jadi `SIG-xx` lewat [`style-template.md`](./style-template.md) dan daftarkan di [`style-library.md`](./style-library.md). Jika hanya eksplorasi, cukup catat pilihan di `docs/ui-manifest.json` (`design.style`).

## Aturan pakai (anti-slop)

- **Satu halaman = satu gaya utama.** Jangan campur dua gaya/metafora material.
- **Formula:** `Base Style (1)` + `Card Grammar (1)` + `Section Rhythm (1)` + `Micro-Motion Pack (1)` + `1 accent action color`.
- **Batas sistem:** 1 font display + 1 font body (+ mono hanya untuk data/kode). Radius konsisten (0/4/8px). Shadow maksimal 1 level.
- **Wajib lolos hukum skill:** kontras WCAG AA, target sentuh >= 44px, `prefers-reduced-motion`, state lengkap (default/hover/focus/active/disabled/loading/error/empty), no purple-neon-AI gradient, no card-in-card, mobile full-edge.
- **Tes slop:** kalau kartu bisa dihapus jadi layout garis/ruang tanpa hilang makna, hapus kartu. Kalau aksen dipakai di semua tempat, itu bukan aksen.
- **Brand klien menang atas warna;** layout/motion/aksesibilitas tetap ikut fondasi skill.

## Modul kombinatif

### Micro-UI packs (M)
| ID | Pack | Isi | Cocok saat |
|---|---|---|---|
| M1 | Press-Tactile | hover +1px translateY, active `scale-[0.98]`, focus ring 2px | default SaaS/app |
| M2 | Ink-Sweep | underline/fill sweep kiri→kanan 150ms | editorial/link-heavy |
| M3 | Stamp/Click | state berubah seperti cap/stempel, checkmark draw | form/approval |
| M4 | Snap-Tab | tab/segment bergeser dengan indikator snap | filter/settings |
| M5 | Count-Tick | angka naik halus (odometer), hanya saat nilai berubah | dashboard/checkout |
| M6 | Lift-Paper | hover lift 1-2px + shadow kertas tipis | katalog/card object |
| M7 | Rail-Slide | panel/sheet masuk dari edge, backdrop tipis | mobile/detail |
| M8 | Pulse-Status | dot status bernapas (opacity), bukan glow neon | realtime/status |
| M9 | Draw-Line | border/icon stroke digambar saat appear | onboarding/empty |
| M10 | Flip-Data | label/price flip vertikal saat update | ticker/score |
| M11 | Soft-Glow | glow hanya pada CTA/focus aktif (1 warna) | dark/cinematic |
| M12 | No-Motion | transisi jadi instant/color-only | `prefers-reduced-motion` |

### Card grammars (C)
| ID | Grammar | Bentuk | Catatan |
|---|---|---|---|
| C1 | Hairline Panel | border 1px, no shadow, radius 4-8px | paling aman/default |
| C2 | Row-Card | baris list full-width, divider bawah | mobile/data list |
| C3 | Ticket/Stub | perforation dashed + stub meta | event/order/coupon |
| C4 | Spec Sheet | header label + field grid + mono value | product/spec/invoice |
| C5 | Folder/Tab | tab atas + body panel | arsip/workspace |
| C6 | Poster Block | warna solid flat, type besar, no shadow | promo/feature |
| C7 | Image-Caption | image-first, caption bawah/overlay tipis | catalog/story |
| C8 | Instrument Module | panel gelap/teknis, status LED, mono | dashboard/ops |
| C9 | Paper Note | kertas/rotasi sangat kecil (maks 1deg), pin | playful/kanban |
| C10 | Split Pane | kiri visual/kanan data, 1 border tengah | detail/compare |
| C11 | Rail Tile | tile horizontal snap rail, min-width tetap | KPI/mobile carousel |
| C12 | Borderless Group | tanpa box; grouping oleh spacing + label | editorial/clean |

### Section rhythms (S)
| ID | Rhythm | Pola section | Pemisah |
|---|---|---|---|
| S1 | Hairline Stack | section full-width bertumpuk | `border-b` 1px |
| S2 | Chapter Rail | nomor bab + judul + isi | rule + index mono |
| S3 | Full-Bleed Band | band warna latar bergantian | background shift |
| S4 | Split 2-Col | kiri narasi/kanan bukti | vertical hairline |
| S5 | Sticky Notes | sidebar sticky + konten scroll | sticky rail |
| S6 | Shelf/Strip | deret item horizontal | shelf line |
| S7 | Spec Grid | grid kaku label/value | grid lines |
| S8 | Poster Break | 1 section visual besar tiap 3-4 section tenang | full-bleed image/color |
| S9 | Stepper Flow | langkah 1-2-3 vertikal/horizontal | connector line |
| S10 | Ledger Rows | baris data rapat, header sticky | row dividers |
| S11 | Mosaic (terkontrol) | 2 ukuran tile saja (besar/kecil) | gap konsisten |
| S12 | Margin Annota | konten + anotasi margin | margin rule |

## 100 gaya (reference)

### A. Editorial / Print (1-10)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 1 | Newsprint Ledger | kertas `#F7F4EF` + tinta hitam + merah cap; grotesk + serif headline | C10 | S2 | M2 |
| 2 | Museum Label | gading putih + abu batu + hitam; serif tajam + sans kecil | C7 | S1 | M6 |
| 3 | Swiss Ticket | krem + oranye tiket `#E86A2C` + hitam; grotesk tebal | C3 | S2 | M1 |
| 4 | Blueprint Memo | biru pudar `#EDF3F8` + navy line + putih; sans teknis + mono | C1 | S7 | M9 |
| 5 | Risograph Poster | off-white + teal `#1F7A7A` + vermillion `#D85A3A`; display tebal | C6 | S8 | M1 |
| 6 | Literary Marginalia | paper `#FBF8F2` + ink coklat-hitam + kuning highlight; serif body | C12 | S12 | M2 |
| 7 | Archive Folder | abu arsip `#F2F1ED` + olive + stamp merah; sans utilitarian | C5 | S6 | M3 |
| 8 | Type Specimen | netral hangat + hitam + aksen cobalt; display variable | C6 | S8 | M9 |
| 9 | Photo Essay | putih + hitam + warna foto dominan; serif headline + mono caption | C7 | S8 | M7 |
| 10 | Receipt Minimal | putih thermal + hitam + abu; mono utama | C3 | S10 | M5 |

### B. Material / Texture (11-20)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 11 | Ceramic Storefront | porcelain `#FAFAF8` + cobalt `#2E5AAC` + clay; humanist sans | C1 | S6 | M6 |
| 12 | Brushed Aluminum | abu metal `#EEF1F4` + graphite + lime indikator; industrial sans | C8 | S7 | M4 |
| 13 | Corkboard Workshop | cork `#D8C7A1` + krem + pin merah; rounded sans | C9 | S6 | M6 |
| 14 | Linen Ledger | linen `#F6F2EA` + sage `#6F8F7A` + charcoal; serif angka | C1 | S10 | M1 |
| 15 | Terrazzo Play | cream + speckle olive/terracotta/slate; geometric sans | C1 | S3 | M6 |
| 16 | Frosted Glass Calm | abu terang + putih glass + biru steel; clean sans (blur hemat) | C1 | S3 | M7 |
| 17 | Carbon Utility | carbon `#1C1E22` + kuning safety `#E2B714` + putih; mono/sans | C8 | S7 | M8 |
| 18 | Paper Cut Layer | krem + pastel kertas (2 warna) + ink; friendly sans | C6 | S3 | M6 |
| 19 | Chalkboard Menu | hijau papan `#2E4A3A` + kapur putih + kuning; hand-drawn terbatas | C1 | S1 | M9 |
| 20 | Denim Workwear | indigo `#2F3F5C` + ecru + orange stitch; grotesk kuat | C4 | S6 | M1 |

### C. Cultural / Place (21-30)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 21 | Konbini Clean | putih + merah label `#E04B4B` + hijau fresh; sans compact | C2 | S6 | M4 |
| 22 | Scandinavian Sauna | birch `#F4EFE8` + arang + amber hangat; sans hangat | C1 | S3 | M1 |
| 23 | Mediterranean Tile | kapur putih + biru tile `#2F6F8F` + terracotta; serif/sans mix | C1 | S3 | M9 |
| 24 | Warung Modern | krem + hijau daun `#4E7A4E` + merah cabe tipis; sans lokal lugas | C2 | S10 | M5 |
| 25 | Parisian Pharmacy | putih + hijau farmasi `#2E7D66` + charcoal; serif elegan | C4 | S1 | M4 |
| 26 | Brazilian Brutalist Pop | beton `#EFEDEA` + hijau blok + hitam; grotesk besar | C6 | S8 | M1 |
| 27 | Moroccan Riad | pasir `#F6F0E6` + teal `#2F7C7A` + brass; serif display | C1 | S3 | M11 |
| 28 | Korean Stationery | susu putih + lilac `#B8A7D8` + mint; rounded sans | C9 | S1 | M6 |
| 29 | Alpine Trail | salju + merah sign `#D94A3A` + hijau topo; sans condensed | C4 | S9 | M8 |
| 30 | Bazaar Ledger | krem + burgundy `#7A3A3A` + brass; serif/body sans | C10 | S10 | M2 |

### D. Technical / Data (31-40)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 31 | Terminal Paper | off-black `#171A1D` + hijau fosfor `#7ED47A` + abu; mono | C8 | S10 | M9 |
| 32 | Control Room | slate gelap `#1F242B` + amber `#F0A33A` + cyan data; sans teknis | C8 | S7 | M8 |
| 33 | Spreadsheet Zen | putih + grid abu + hijau formula `#2E8B57`; sans tabular | C2 | S10 | M4 |
| 34 | Radar Ops | navy `#182433` + lime radar `#A7D84A`; mono + sans | C8 | S7 | M8 |
| 35 | Fintech Ticker | off-black + putih + hijau naik/merah turun (data only); tabular sans | C2 | S10 | M10 |
| 36 | Lab Notebook | putih + biru pen `#2F5EA8` + merah margin; sans/mono | C4 | S2 | M3 |
| 37 | Dev Docs Calm | `#F7F8FA` + slate + violet kode kecil; sans + mono | C10 | S5 | M3 |
| 38 | Geospatial Quiet | pasir peta `#F3EFE7` + hijau taman + biru air; sans | C10 | S4 | M8 |
| 39 | Audio Mixer | charcoal `#23262B` + amber meter + silver; condensed sans | C8 | S7 | M1 |
| 40 | Sensor Dashboard | putih + slate + semantic status; tabular sans | C11 | S7 | M8 |

### E. Commerce / Hospitality (41-50)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 41 | Boutique Receipt | krem + hitam + gold `#B89A5B`; serif elegan + mono harga | C2 | S10 | M1 |
| 42 | Coffee Menu Board | coklat `#4A352B` + cream + hijau daun; rounded sans | C2 | S6 | M4 |
| 43 | Hotel Keycard | navy `#1F2E45` + emas pucat + ivory; serif tenang | C1 | S3 | M7 |
| 44 | Farmer's Market | kraft `#EFE4D2` + hijau sayur + tomat; friendly sans | C4 | S6 | M5 |
| 45 | Streetwear Drop | hitam putih + merah harga `#D8433A`; condensed grotesk | C6 | S8 | M4 |
| 46 | Bookshop Cozy | maroon `#6A3A3A` + paper + forest; serif | C7 | S6 | M6 |
| 47 | Beauty Counter | blush `#F7F1EF` + rose brown + charcoal; elegant sans | C7 | S9 | M4 |
| 48 | Grocery Label | putih + hijau fresh `#4C8C5A` + kuning promo; sans bold | C4 | S6 | M5 |
| 49 | Travel Boarding | biru muda `#EEF5FB` + navy + kuning gate; sans ticket | C3 | S9 | M3 |
| 50 | Real Estate Blueprint | putih + navy `#243A5A` + emas peta; sans/serif mix | C4 | S4 | M7 |

### F. Playful / Expressive (51-60)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 51 | Sticker Pack | putih + primer terbatas (merah/biru/kuning) + outline hitam; rounded sans | C6 | S6 | M6 |
| 52 | Bubblegum Pop | cream + pink `#E86AA6` + biru soda (kontrol); chunky sans | C1 | S3 | M1 |
| 53 | Toy Blocks | putih + primary block; geometric sans | C6 | S11 | M6 |
| 54 | Retro Game HUD | ungu gelap `#2A2140` + lime `#A6E35A` + pink skor; pixel/mono | C8 | S7 | M10 |
| 55 | Comic Panel | putih + hitam tebal + halftone abu; grotesk (bukan comic sans) | C1 | S11 | M6 |
| 56 | Candy Wrapper | pastel stripe + coklat teks; display bulat | C6 | S3 | M7 |
| 57 | Playground Map | hijau rumput + warna zona; friendly sans | C4 | S9 | M8 |
| 58 | Neon Sign (controlled) | gelap `#14171B` + 1 neon hijau saja; sans bold | C1 | S8 | M11 |
| 59 | Confetti Minimal | netral putih/abu + 1 aksen sukses; sans bersih | C1 | S1 | M1 |
| 60 | Mascot Helper | netral + 1 warna maskot; humanist sans | C9 | S3 | M8 |

### G. Dark / Cinematic (61-70)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 61 | Noir Dossier | hitam hangat `#1A1817` + ivory + merah kasus; serif/noir sans | C5 | S2 | M9 |
| 62 | Cinema Credits | hitam + putih + emas `#C9A85A`; wide sans | C12 | S8 | M9 |
| 63 | Space Mission | near-black + putih + oranye `#E07A2F`; teknis sans | C8 | S7 | M5 |
| 64 | Midnight Jazz | navy gelap `#18202B` + brass + cream; serif elegan | C7 | S3 | M8 |
| 65 | Obsidian Editorial | obsidian `#121417` + stone + lime aksen `#B7D85A`; grotesk | C1 | S1 | M11 |
| 66 | Carbon Sport | hitam + merah racing `#D84A4A` + putih; condensed sans | C4 | S3 | M10 |
| 67 | Dark Botanical | hijau gelap `#1D2A24` + sage + cream; serif organik | C7 | S3 | M9 |
| 68 | Hacker Zine | hitam + hijau terminal + pink xerox (aksen kecil); mono | C6 | S8 | M9 |
| 69 | Luxury Watch | hitam matte + perak + emas jam; serif presisi | C4 | S1 | M5 |
| 70 | Stormy Coastal | slate biru `#24313D` + foam + amber mercusuar; sans kuat | C1 | S3 | M8 |

### H. Soft / Human (71-80)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 71 | Clinic Calm | putih + teal lembut `#6BAAA3` + navy teks; humanist sans | C1 | S1 | M3 |
| 72 | Kindergarten Craft | krem + pastel primer + kertas; rounded sans | C9 | S6 | M6 |
| 73 | Wellness Journal | sand `#F5F1EA` + sage + terracotta; serif hangat | C2 | S2 | M8 |
| 74 | Community Noticeboard | krem + biru pin + kertas; sans ramah | C9 | S6 | M6 |
| 75 | Soft Fintech | off-white + mint `#7FC7B0` + navy; sans modern tenang | C11 | S7 | M5 |
| 76 | Charity Warmth | peach `#F6EEE9` + plum `#7A4A63` + cream; serif human | C7 | S3 | M5 |
| 77 | Learning Path | putih + indigo lembut `#6C7FD8` + hijau progress; sans | C4 | S9 | M3 |
| 78 | Pet Care | cream + teal `#5FA8A0` + orange collar; rounded sans | C7 | S6 | M6 |
| 79 | Recipe Card | krem + hijau herbal + tomat `#D96B5A`; serif/sans | C4 | S10 | M5 |
| 80 | Human Support | warm gray + blue trust `#4E7CB2` + cream; humanist sans | C2 | S3 | M8 |

### I. Geometric / System (81-90)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 81 | Modular Gridline | putih + hitam + biru aksen `#3C6FE0`; grotesk | C1 | S7 | M4 |
| 82 | Isometric Blocks | light gray + biru redup + shadow arah tetap; geometric sans | C6 | S11 | M6 |
| 83 | Circle System | putih + hitam + dot warna primer; sans bulat | C11 | S1 | M9 |
| 84 | Monoline Iconic | cream + ink line + 1 fill warna; sans mono-line feel | C1 | S1 | M9 |
| 85 | Split Diagonal | dua tone netral + aksen merah/oranye; sans tegas | C10 | S8 | M7 |
| 86 | Stacked Bars | netral + warna data bar; tabular sans | C11 | S7 | M9 |
| 87 | Dot Matrix | off-white + dot grid abu + merah marker; mono | C1 | S7 | M9 |
| 88 | Window Pane | putih + frame gelap + sky blue; sans bersih | C10 | S4 | M7 |
| 89 | Tag & Token | abu muda + tag warna semantik; sans compact | C2 | S6 | M4 |
| 90 | Origami Fold | putih kertas + shadow lipat + 1 aksen; sans presisi | C1 | S1 | M7 |

### J. Experimental / Hybrid (91-100)
| # | Nama | Base (warna + type) | C | S | M |
|---:|---|---|---|---|---|
| 91 | Eco Dashboard | earth `#F4F1EA` + lime data `#8CB84A` + charcoal; sans+mono | C11 | S7 | M9 |
| 92 | Finance Editorial | paper + hijau uang `#3E7A5A` + hitam; serif headline | C2 | S10 | M5 |
| 93 | Museum Shop | gallery white + aksen warna produk; serif/sans | C7 | S6 | M1 |
| 94 | Civic Form | off-white + navy gov `#24406A` + merah required; sans jelas | C1 | S9 | M3 |
| 95 | Sports Scoreboard | dark `#1B1F24` + warna tim + lime skor; condensed sans | C11 | S7 | M10 |
| 96 | Science Fair | putih + warna primer terkontrol + graph paper; sans | C4 | S7 | M9 |
| 97 | Music Playlist | netral gelap/terang + accent dari cover (1 warna); sans | C2 | S10 | M5 |
| 98 | Portfolio Casefile | warm gray + hitam + tag warna proyek; grotesk editorial | C7 | S2 | M7 |
| 99 | Map + List Hybrid | sand map + list putih + biru pin; sans | C10 | S4 | M8 |
| 100 | Monochrome + One Verb | abu/hitam-putih + 1 warna aksi saja; sans tegas | C12 | S1 | M1 |

## Catatan cepat

- Hindari kombinasi slop default: ungu/cyan/pink gradient + glass blur tebal + 3 kartu identik + hero mockup 3D mengambang.
- `C1/C2/C12 + S1/S10` adalah baseline aman untuk produk serius; tambah karakter lewat warna/type/micro-motion, bukan lewat dekorasi berat.
- Gaya dark (61-70, 54, 58, 95, 97) tetap wajib kontras AA, fokus terlihat, dan status bukan warna saja.
- Jika memilih gaya dari katalog ini untuk proyek nyata, tulis di `docs/ui-manifest.json`: `design.style` (ID/nama katalog), token/palet, radius, dan komponen yang dipakai.
