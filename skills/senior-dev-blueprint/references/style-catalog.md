# Style Catalog — 100 Combinative (Reference Only)

This catalog is a **style selection reference** (not a personal spec as detailed as `SIG-01`). Its purpose is to give varied, creative, combinative visual directions without falling into generic/slop patterns.

> **How to use:** pick **1 primary style** per project/page, then lock its companions. If a style is used seriously/repeatedly, promote it to `SIG-xx` via [`style-template.md`](./style-template.md) and register it in [`style-library.md`](./style-library.md). If it is only exploration, just record the choice in `docs/ui-manifest.json` (`design.style`).

## Usage rules (anti-slop)

- **One page = one primary style.** Do not mix two styles/material metaphors.
- **Formula:** `Base Style (1)` + `Card Grammar (1)` + `Section Rhythm (1)` + `Micro-Motion Pack (1)` + `1 accent action color`.
- **System limits:** 1 display font + 1 body font (+ mono only for data/code). Consistent radius (0/4/8px). Shadow at most 1 level.
- **Must pass the skill's laws:** WCAG AA contrast, touch targets >= 44px, `prefers-reduced-motion`, complete states (default/hover/focus/active/disabled/loading/error/empty), no purple-neon-AI gradient, no card-in-card, full-edge mobile.
- **Slop test:** if the card can be removed and the layout becomes lines/space without losing meaning, remove the card. If the accent is used everywhere, it is not an accent.
- **Client brand wins over color;** layout/motion/accessibility still follow the skill foundation.

## Combinative modules

### Micro-UI packs (M)
| ID | Pack | Contents | Best when |
|---|---|---|---|
| M1 | Press-Tactile | hover +1px translateY, active `scale-[0.98]`, focus ring 2px | default SaaS/app |
| M2 | Ink-Sweep | underline/fill sweep left→right 150ms | editorial/link-heavy |
| M3 | Stamp/Click | state changes like a stamp, checkmark draw | form/approval |
| M4 | Snap-Tab | tab/segment slides with a snap indicator | filter/settings |
| M5 | Count-Tick | numbers rise smoothly (odometer), only when the value changes | dashboard/checkout |
| M6 | Lift-Paper | hover lift 1-2px + thin paper shadow | catalog/card object |
| M7 | Rail-Slide | panel/sheet enters from the edge, thin backdrop | mobile/detail |
| M8 | Pulse-Status | status dot breathes (opacity), not a neon glow | realtime/status |
| M9 | Draw-Line | border/icon stroke drawn on appear | onboarding/empty |
| M10 | Flip-Data | label/price flips vertically on update | ticker/score |
| M11 | Soft-Glow | glow only on active CTA/focus (1 color) | dark/cinematic |
| M12 | No-Motion | transitions become instant/color-only | `prefers-reduced-motion` |

### Card grammars (C)
| ID | Grammar | Shape | Notes |
|---|---|---|---|
| C1 | Hairline Panel | border 1px, no shadow, radius 4-8px | safest/default |
| C2 | Row-Card | full-width list row, bottom divider | mobile/data list |
| C3 | Ticket/Stub | dashed perforation + stub meta | event/order/coupon |
| C4 | Spec Sheet | header label + field grid + mono value | product/spec/invoice |
| C5 | Folder/Tab | top tab + body panel | archive/workspace |
| C6 | Poster Block | flat solid color, large type, no shadow | promo/feature |
| C7 | Image-Caption | image-first, bottom/overlay thin caption | catalog/story |
| C8 | Instrument Module | dark/technical panel, status LED, mono | dashboard/ops |
| C9 | Paper Note | paper/very slight rotation (max 1deg), pin | playful/kanban |
| C10 | Split Pane | left visual/right data, 1 center border | detail/compare |
| C11 | Rail Tile | horizontal snap rail tiles, fixed min-width | KPI/mobile carousel |
| C12 | Borderless Group | no box; grouping by spacing + label | editorial/clean |

### Section rhythms (S)
| ID | Rhythm | Section pattern | Separator |
|---|---|---|---|
| S1 | Hairline Stack | full-width sections stacked | `border-b` 1px |
| S2 | Chapter Rail | chapter number + title + content | rule + mono index |
| S3 | Full-Bleed Band | alternating background color bands | background shift |
| S4 | Split 2-Col | left narrative/right evidence | vertical hairline |
| S5 | Sticky Notes | sticky sidebar + scrolling content | sticky rail |
| S6 | Shelf/Strip | horizontal row of items | shelf line |
| S7 | Spec Grid | rigid label/value grid | grid lines |
| S8 | Poster Break | 1 large visual section every 3-4 quiet sections | full-bleed image/color |
| S9 | Stepper Flow | steps 1-2-3 vertical/horizontal | connector line |
| S10 | Ledger Rows | tight data rows, sticky header | row dividers |
| S11 | Mosaic (controlled) | only 2 tile sizes (large/small) | consistent gap |
| S12 | Margin Annotation | content + margin annotation | margin rule |

## 100 styles (reference)

### A. Editorial / Print (1-10)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 1 | Newsprint Ledger | paper `#F7F4EF` + black ink + stamp red; grotesk + serif headline | C10 | S2 | M2 |
| 2 | Museum Label | ivory white + stone gray + black; sharp serif + small sans | C7 | S1 | M6 |
| 3 | Swiss Ticket | cream + ticket orange `#E86A2C` + black; bold grotesk | C3 | S2 | M1 |
| 4 | Blueprint Memo | faded blue `#EDF3F8` + navy line + white; technical sans + mono | C1 | S7 | M9 |
| 5 | Risograph Poster | off-white + teal `#1F7A7A` + vermillion `#D85A3A`; bold display | C6 | S8 | M1 |
| 6 | Literary Marginalia | paper `#FBF8F2` + brown-black ink + highlight yellow; serif body | C12 | S12 | M2 |
| 7 | Archive Folder | archive gray `#F2F1ED` + olive + stamp red; utilitarian sans | C5 | S6 | M3 |
| 8 | Type Specimen | warm neutral + black + cobalt accent; variable display | C6 | S8 | M9 |
| 9 | Photo Essay | white + black + dominant photo color; serif headline + mono caption | C7 | S8 | M7 |
| 10 | Receipt Minimal | thermal white + black + gray; primary mono | C3 | S10 | M5 |

### B. Material / Texture (11-20)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 11 | Ceramic Storefront | porcelain `#FAFAF8` + cobalt `#2E5AAC` + clay; humanist sans | C1 | S6 | M6 |
| 12 | Brushed Aluminum | metal gray `#EEF1F4` + graphite + lime indicator; industrial sans | C8 | S7 | M4 |
| 13 | Corkboard Workshop | cork `#D8C7A1` + cream + pin red; rounded sans | C9 | S6 | M6 |
| 14 | Linen Ledger | linen `#F6F2EA` + sage `#6F8F7A` + charcoal; serif numerals | C1 | S10 | M1 |
| 15 | Terrazzo Play | cream + olive/terracotta/slate speckle; geometric sans | C1 | S3 | M6 |
| 16 | Frosted Glass Calm | light gray + glass white + steel blue; clean sans (frugal blur) | C1 | S3 | M7 |
| 17 | Carbon Utility | carbon `#1C1E22` + safety yellow `#E2B714` + white; mono/sans | C8 | S7 | M8 |
| 18 | Paper Cut Layer | cream + paper pastels (2 colors) + ink; friendly sans | C6 | S3 | M6 |
| 19 | Chalkboard Menu | board green `#2E4A3A` + white chalk + yellow; limited hand-drawn | C1 | S1 | M9 |
| 20 | Denim Workwear | indigo `#2F3F5C` + ecru + orange stitch; strong grotesk | C4 | S6 | M1 |

### C. Cultural / Place (21-30)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 21 | Konbini Clean | white + label red `#E04B4B` + fresh green; compact sans | C2 | S6 | M4 |
| 22 | Scandinavian Sauna | birch `#F4EFE8` + charcoal + warm amber; warm sans | C1 | S3 | M1 |
| 23 | Mediterranean Tile | chalk white + tile blue `#2F6F8F` + terracotta; serif/sans mix | C1 | S3 | M9 |
| 24 | Modern Warung | cream + leaf green `#4E7A4E` + thin chili red; plain local sans | C2 | S10 | M5 |
| 25 | Parisian Pharmacy | white + pharmacy green `#2E7D66` + charcoal; elegant serif | C4 | S1 | M4 |
| 26 | Brazilian Brutalist Pop | concrete `#EFEDEA` + block green + black; large grotesk | C6 | S8 | M1 |
| 27 | Moroccan Riad | sand `#F6F0E6` + teal `#2F7C7A` + brass; display serif | C1 | S3 | M11 |
| 28 | Korean Stationery | milk white + lilac `#B8A7D8` + mint; rounded sans | C9 | S1 | M6 |
| 29 | Alpine Trail | snow + sign red `#D94A3A` + topo green; condensed sans | C4 | S9 | M8 |
| 30 | Bazaar Ledger | cream + burgundy `#7A3A3A` + brass; serif/body sans | C10 | S10 | M2 |

### D. Technical / Data (31-40)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 31 | Terminal Paper | off-black `#171A1D` + phosphor green `#7ED47A` + gray; mono | C8 | S10 | M9 |
| 32 | Control Room | dark slate `#1F242B` + amber `#F0A33A` + data cyan; technical sans | C8 | S7 | M8 |
| 33 | Spreadsheet Zen | white + gray grid + formula green `#2E8B57`; tabular sans | C2 | S10 | M4 |
| 34 | Radar Ops | navy `#182433` + radar lime `#A7D84A`; mono + sans | C8 | S7 | M8 |
| 35 | Fintech Ticker | off-black + white + up green/down red (data only); tabular sans | C2 | S10 | M10 |
| 36 | Lab Notebook | white + pen blue `#2F5EA8` + margin red; sans/mono | C4 | S2 | M3 |
| 37 | Dev Docs Calm | `#F7F8FA` + slate + small code violet; sans + mono | C10 | S5 | M3 |
| 38 | Geospatial Quiet | map sand `#F3EFE7` + park green + water blue; sans | C10 | S4 | M8 |
| 39 | Audio Mixer | charcoal `#23262B` + amber meter + silver; condensed sans | C8 | S7 | M1 |
| 40 | Sensor Dashboard | white + slate + semantic status; tabular sans | C11 | S7 | M8 |

### E. Commerce / Hospitality (41-50)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 41 | Boutique Receipt | cream + black + gold `#B89A5B`; elegant serif + price mono | C2 | S10 | M1 |
| 42 | Coffee Menu Board | brown `#4A352B` + cream + leaf green; rounded sans | C2 | S6 | M4 |
| 43 | Hotel Keycard | navy `#1F2E45` + pale gold + ivory; calm serif | C1 | S3 | M7 |
| 44 | Farmer's Market | kraft `#EFE4D2` + vegetable green + tomato; friendly sans | C4 | S6 | M5 |
| 45 | Streetwear Drop | black white + price red `#D8433A`; condensed grotesk | C6 | S8 | M4 |
| 46 | Bookshop Cozy | maroon `#6A3A3A` + paper + forest; serif | C7 | S6 | M6 |
| 47 | Beauty Counter | blush `#F7F1EF` + rose brown + charcoal; elegant sans | C7 | S9 | M4 |
| 48 | Grocery Label | white + fresh green `#4C8C5A` + promo yellow; bold sans | C4 | S6 | M5 |
| 49 | Travel Boarding | light blue `#EEF5FB` + navy + gate yellow; ticket sans | C3 | S9 | M3 |
| 50 | Real Estate Blueprint | white + navy `#243A5A` + map gold; sans/serif mix | C4 | S4 | M7 |

### F. Playful / Expressive (51-60)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 51 | Sticker Pack | white + limited primaries (red/blue/yellow) + black outline; rounded sans | C6 | S6 | M6 |
| 52 | Bubblegum Pop | cream + pink `#E86AA6` + soda blue (controlled); chunky sans | C1 | S3 | M1 |
| 53 | Toy Blocks | white + primary blocks; geometric sans | C6 | S11 | M6 |
| 54 | Retro Game HUD | dark purple `#2A2140` + lime `#A6E35A` + score pink; pixel/mono | C8 | S7 | M10 |
| 55 | Comic Panel | white + heavy black + gray halftone; grotesk (not comic sans) | C1 | S11 | M6 |
| 56 | Candy Wrapper | pastel stripes + text brown; rounded display | C6 | S3 | M7 |
| 57 | Playground Map | grass green + zone colors; friendly sans | C4 | S9 | M8 |
| 58 | Neon Sign (controlled) | dark `#14171B` + 1 green neon only; bold sans | C1 | S8 | M11 |
| 59 | Confetti Minimal | white/gray neutral + 1 success accent; clean sans | C1 | S1 | M1 |
| 60 | Mascot Helper | neutral + 1 mascot color; humanist sans | C9 | S3 | M8 |

### G. Dark / Cinematic (61-70)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 61 | Noir Dossier | warm black `#1A1817` + ivory + case red; serif/noir sans | C5 | S2 | M9 |
| 62 | Cinema Credits | black + white + gold `#C9A85A`; wide sans | C12 | S8 | M9 |
| 63 | Space Mission | near-black + white + orange `#E07A2F`; technical sans | C8 | S7 | M5 |
| 64 | Midnight Jazz | dark navy `#18202B` + brass + cream; elegant serif | C7 | S3 | M8 |
| 65 | Obsidian Editorial | obsidian `#121417` + stone + lime accent `#B7D85A`; grotesk | C1 | S1 | M11 |
| 66 | Carbon Sport | black + racing red `#D84A4A` + white; condensed sans | C4 | S3 | M10 |
| 67 | Dark Botanical | dark green `#1D2A24` + sage + cream; organic serif | C7 | S3 | M9 |
| 68 | Hacker Zine | black + terminal green + xerox pink (small accent); mono | C6 | S8 | M9 |
| 69 | Luxury Watch | matte black + silver + watch gold; precision serif | C4 | S1 | M5 |
| 70 | Stormy Coastal | slate blue `#24313D` + foam + lighthouse amber; strong sans | C1 | S3 | M8 |

### H. Soft / Human (71-80)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 71 | Clinic Calm | white + soft teal `#6BAAA3` + text navy; humanist sans | C1 | S1 | M3 |
| 72 | Kindergarten Craft | cream + primary pastels + paper; rounded sans | C9 | S6 | M6 |
| 73 | Wellness Journal | sand `#F5F1EA` + sage + terracotta; warm serif | C2 | S2 | M8 |
| 74 | Community Noticeboard | cream + pin blue + paper; friendly sans | C9 | S6 | M6 |
| 75 | Soft Fintech | off-white + mint `#7FC7B0` + navy; calm modern sans | C11 | S7 | M5 |
| 76 | Charity Warmth | peach `#F6EEE9` + plum `#7A4A63` + cream; human serif | C7 | S3 | M5 |
| 77 | Learning Path | white + soft indigo `#6C7FD8` + progress green; sans | C4 | S9 | M3 |
| 78 | Pet Care | cream + teal `#5FA8A0` + collar orange; rounded sans | C7 | S6 | M6 |
| 79 | Recipe Card | cream + herbal green + tomato `#D96B5A`; serif/sans | C4 | S10 | M5 |
| 80 | Human Support | warm gray + trust blue `#4E7CB2` + cream; humanist sans | C2 | S3 | M8 |

### I. Geometric / System (81-90)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 81 | Modular Gridline | white + black + accent blue `#3C6FE0`; grotesk | C1 | S7 | M4 |
| 82 | Isometric Blocks | light gray + muted blue + fixed-direction shadow; geometric sans | C6 | S11 | M6 |
| 83 | Circle System | white + black + primary-color dots; round sans | C11 | S1 | M9 |
| 84 | Monoline Iconic | cream + ink line + 1 fill color; sans mono-line feel | C1 | S1 | M9 |
| 85 | Split Diagonal | two neutral tones + red/orange accent; firm sans | C10 | S8 | M7 |
| 86 | Stacked Bars | neutral + data-bar colors; tabular sans | C11 | S7 | M9 |
| 87 | Dot Matrix | off-white + gray dot grid + marker red; mono | C1 | S7 | M9 |
| 88 | Window Pane | white + dark frame + sky blue; clean sans | C10 | S4 | M7 |
| 89 | Tag & Token | light gray + semantic color tags; compact sans | C2 | S6 | M4 |
| 90 | Origami Fold | paper white + fold shadow + 1 accent; precision sans | C1 | S1 | M7 |

### J. Experimental / Hybrid (91-100)
| # | Name | Base (color + type) | C | S | M |
|---:|---|---|---|---|---|
| 91 | Eco Dashboard | earth `#F4F1EA` + data lime `#8CB84A` + charcoal; sans+mono | C11 | S7 | M9 |
| 92 | Finance Editorial | paper + money green `#3E7A5A` + black; serif headline | C2 | S10 | M5 |
| 93 | Museum Shop | gallery white + product-color accent; serif/sans | C7 | S6 | M1 |
| 94 | Civic Form | off-white + gov navy `#24406A` + required red; clear sans | C1 | S9 | M3 |
| 95 | Sports Scoreboard | dark `#1B1F24` + team colors + score lime; condensed sans | C11 | S7 | M10 |
| 96 | Science Fair | white + controlled primary colors + graph paper; sans | C4 | S7 | M9 |
| 97 | Music Playlist | dark/light neutral + accent from cover (1 color); sans | C2 | S10 | M5 |
| 98 | Portfolio Casefile | warm gray + black + project color tags; editorial grotesk | C7 | S2 | M7 |
| 99 | Map + List Hybrid | map sand + white list + pin blue; sans | C10 | S4 | M8 |
| 100 | Monochrome + One Verb | gray/black-white + 1 action color only; firm sans | C12 | S1 | M1 |

## Quick notes

- Avoid the default slop combination: purple/cyan/pink gradient + thick glass blur + 3 identical cards + floating 3D hero mockup.
- `C1/C2/C12 + S1/S10` is a safe baseline for serious products; add character through color/type/micro-motion, not heavy decoration.
- Dark styles (61-70, 54, 58, 95, 97) still require AA contrast, visible focus, and status not conveyed by color alone.
- If you pick a style from this catalog for a real project, write in `docs/ui-manifest.json`: `design.style` (catalog ID/name), token/palette, radius, and the components used.
