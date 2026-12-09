# SIG-XX — <Style Name>

> Template. Salin file ini menjadi `references/signature-taste-<slug>.md`, ganti semua placeholder, lalu daftarkan di [`style-library.md`](./style-library.md).

| Field | Isi |
| :--- | :--- |
| **ID** | `SIG-XX` |
| **Nama** | `<Style Name>` |
| **Versi** | `1.0.0` |
| **Status** | `Draft` / `Active` / `Deprecated` |
| **Sumber** | `<produk / repo / screenshot yang diekstrak>` |
| **Token** | `assets/design-system-<slug>.css` |
| **Kelas prefix** | `<mis. wa-, sw-, mw->` |

---

## 1. When to Use / Not For

**Gunakan ketika:**
- `<jenis brief, audiens, dan kesan yang diinginkan>`

**Jangan gunakan ketika:**
- `<brief yang jelas butuh arah lain>`

**Gaya ini bukan:** `<satu kalimat untuk mencegah salah pakai>`

---

## 2. Signature Laws

Tulis 8–12 hukum yang tidak boleh dilanggar. Setiap hukum harus bisa diperiksa di layar.

1. `<hukum warna>`
2. `<hukum layout>`
3. `<hukum radius / bentuk>`
4. `<hukum hero>`
5. `<hukum ritme section>`
6. `<hukum tipografi>`
7. `<hukum komponen>`
8. `<hukum motion>`
9. `<hukum aksesibilitas>`
10. `<hukum larangan>`

---

## 3. Palette & Tokens

### Brand dan struktur

| Role | Token | Hex | Use |
| :--- | :--- | :--- | :--- |
| Brand | `--color-brand` | `#......` | `<use>` |
| Brand hover | `--color-brand-hover` | `#......` | `<use>` |
| Accent | `--color-brand-accent` | `#......` | `<use>` |
| Ink | `--color-dark` | `#......` | `<use>` |

### Netral

| Role | Token | Hex |
| :--- | :--- | :--- |
| Canvas | `--color-canvas` | `#......` |
| Surface | `--color-surface` | `#......` |
| Raised | `--color-surface-raised` | `#......` |
| Border | `--color-border` | `#......` |
| Text primary | `--color-text-primary` | `#......` |
| Text secondary | `--color-text-secondary` | `#......` |
| Text tertiary | `--color-text-tertiary` | `#......` |

### Semantik

| Meaning | Text | Background | Border |
| :--- | :--- | :--- | :--- |
| Success | `......` | `......` | `......` |
| Warning | `......` | `......` | `......` |
| Danger | `......` | `......` | `......` |
| Info | `......` | `......` | `......` |

### Shadow

```css
--shadow-xs: ...;
--shadow-sm: ...;
--shadow-md: ...;
```

---

## 4. Typography

| Role | Face | Size / weight | Notes |
| :--- | :--- | :--- | :--- |
| Hero H1 | `<face>` | `<size>`, `<weight>` | `<tracking/leading>` |
| Section H2 | `<face>` | `<size>`, `<weight>` | `<tracking/leading>` |
| Body | `<face>` | `<size>`, `<weight>` | `<color/leading>` |
| Micro label | `<face>` | `<size>`, `<weight>` | `<tracking/case>` |
| Data | `<face>` | `<size>`, `<weight>` | `<mono rules>` |

Aturan:
- `<aturan font loading>`
- `<aturan heading>`
- `<aturan mono>`

---

## 5. Layout Skeleton

### Public page

```
viewport
└─ section  <container / padding / border>
   └─ rail  <max-width / rule>
      └─ content  <measure / padding>
```

- `<chrome height / container width>`
- `<mobile behavior>`
- `<section rhythm>`

### App workspace

```
<shell>
├─ <sidebar>
└─ <canvas>
   ├─ <header>
   ├─ <content>
   └─ <mobile bar>
```

- `<header-first rules>`
- `<panel / hairline rules>`
- `<mobile bottom bar clearance>`

---

## 6. Hero Recipe

### Layers (back to front)

1. `<ground layer>`
2. `<light / texture>`
3. `<subject visual>`
4. `<headline treatment>`
5. `<subtitle>`
6. `<actions>`

### Entrance

- `<elements>`
- `<duration / stagger / easing>`
- `<reduced-motion rest>`
- `<LCP strategy>`

### Anti-patterns

- `<hal yang langsung merusak gaya ini>`
- `<...>`

---

## 7. Section Recipes

### A. `<Section name>`

- `<header pattern>`
- `<body pattern>`
- `<card / item rules>`
- `<mobile behavior>`
- `<hover interaction>`

### B. `<Section name>`

- `<...>`

### C. `<Section name>`

- `<...>`

---

## 8. Component Recipes

### Buttons

| Variant | Background | Text | Border | Hover |
| :--- | :--- | :--- | :--- | :--- |
| Primary | `......` | `......` | `......` | `......` |
| Accent | `......` | `......` | `......` | `......` |
| Secondary | `......` | `......` | `......` | `......` |

- `<radius / height / press / focus>`

### Inputs

- `<surface / border / focus / label / error>`

### Cards

- `<surface / border / radius / shadow / hover>`
- `<nesting limit>`

### Badges

- `<shape / type / color pairing>`

### Navigation

- `<desktop / active state>`
- `<mobile / bottom bar>`

### Icons

- `<family / stroke / duotone / no emoji>`

---

## 9. Motion Budget

| Motion | Timing | Easing |
| :--- | :--- | :--- |
| Micro hover | `......` | `......` |
| Entrance | `......` | `......` |
| Loop | `......` | `......` |

Rules:
- `<property yang boleh dianimasikan>`
- `<pause / off-screen rules>`
- `<reduced motion>`
- `<cleanup>`

---

## 10. Responsive Rules

- **390px:** `<...>`
- **768px:** `<...>`
- **1024px+:** `<...>`
- **1440px:** `<...>`
- `<touch target / table / snap rail rules>`

---

## 11. Performance Habits

- `<font strategy>`
- `<LCP strategy>`
- `<lazy mount / code split>`
- `<CLS / image dimensions>`
- `<loop / observer cleanup>`

---

## 12. Do / Don't

**Do**
- `<...>`

**Don't**
- `<...>`

---

## 13. Adoption Checklist

- [ ] `<warna / token>`
- [ ] `<layout / rail>`
- [ ] `<hero>`
- [ ] `<tipografi>`
- [ ] `<komponen>`
- [ ] `<motion>`
- [ ] `<responsive>`
- [ ] `<aksesibilitas>`
- [ ] `<larangan>`

---

## 14. Source Notes

- Diekstrak dari: `<sumber>`
- Pola yang sengaja dipertajam: `<...>`
- Pola sumber yang diganti karena melanggar hukum skill: `<...>`
- Aset yang tidak boleh disalin: `<copy, logo, foto, ilustrasi>`
