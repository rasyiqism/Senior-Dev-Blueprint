# SIG-XX — <Style Name>

> Template. Copy this file to `references/signature-taste-<slug>.md`, replace every placeholder, then register it in [`style-library.md`](./style-library.md).

| Field | Value |
| :--- | :--- |
| **ID** | `SIG-XX` |
| **Name** | `<Style Name>` |
| **Version** | `1.0.0` |
| **Status** | `Draft` / `Active` / `Deprecated` |
| **Source** | `<product / repo / screenshot being extracted>` |
| **Token** | `assets/design-system-<slug>.css` |
| **Class prefix** | `<e.g. wa-, sw-, mw->` |

---

## 1. When to Use / Not For

**Use when:**
- `<brief type, audience, and desired impression>`

**Do not use when:**
- `<a brief that clearly needs another direction>`

**This style is not:** `<one sentence to prevent misuse>`

---

## 2. Signature Laws

Write 8–12 laws that must not be violated. Each law must be checkable on screen.

1. `<color law>`
2. `<layout law>`
3. `<radius / shape law>`
4. `<hero law>`
5. `<section rhythm law>`
6. `<typography law>`
7. `<component law>`
8. `<motion law>`
9. `<accessibility law>`
10. `<prohibition law>`

---

## 3. Palette & Tokens

### Brand and structure

| Role | Token | Hex | Use |
| :--- | :--- | :--- | :--- |
| Brand | `--color-brand` | `#......` | `<use>` |
| Brand hover | `--color-brand-hover` | `#......` | `<use>` |
| Accent | `--color-brand-accent` | `#......` | `<use>` |
| Ink | `--color-dark` | `#......` | `<use>` |

### Neutral

| Role | Token | Hex |
| :--- | :--- | :--- |
| Canvas | `--color-canvas` | `#......` |
| Surface | `--color-surface` | `#......` |
| Raised | `--color-surface-raised` | `#......` |
| Border | `--color-border` | `#......` |
| Text primary | `--color-text-primary` | `#......` |
| Text secondary | `--color-text-secondary` | `#......` |
| Text tertiary | `--color-text-tertiary` | `#......` |

### Semantic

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

Rules:
- `<font loading rule>`
- `<heading rule>`
- `<mono rule>`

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

- `<things that immediately break this style>`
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
- `<properties allowed to animate>`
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

- [ ] `<color / token>`
- [ ] `<layout / rail>`
- [ ] `<hero>`
- [ ] `<typography>`
- [ ] `<components>`
- [ ] `<motion>`
- [ ] `<responsive>`
- [ ] `<accessibility>`
- [ ] `<prohibitions>`

---

## 14. Source Notes

- Extracted from: `<source>`
- Patterns deliberately sharpened: `<...>`
- Source patterns replaced for violating skill laws: `<...>`
- Assets that must not be copied: `<copy, logo, photo, illustration>`
