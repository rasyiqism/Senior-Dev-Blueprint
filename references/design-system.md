# Rasyiqi Design System: Tokenized Architecture & Component Primitives

The **Rasyiqi Design System** provides a strict, tokenized foundation for all user interfaces. It eliminates arbitrary styling decisions, enforces visual consistency across apps, and prevents AI slop by formalizing every color, spacing unit, corner radius, elevation level, and interactive state into a cohesive design language.

---

## 1. Design Tokens Architecture (Tailwind CSS v4 + CSS Variables)

All styles must derive from semantic design tokens, never from raw arbitrary hex colors or haphazard spacing values.

The starter [`assets/design-system.css`](../assets/design-system.css) wires these tokens into Tailwind v4 with `@theme inline`: raw `--ds-*` values become real utilities (`bg-canvas`, `bg-surface`, `text-primary`, `text-secondary`, `border-subtle`, `border-strong`, `text-brand`), and `.dark` overrides keep working because the utilities read the live variable. The documented `--color-*` names remain as aliases for inline CSS and older code.

### A. Surface & Canvas Tokens (Layered Depth)

| Token | CSS Variable | Light Mode | Dark Mode | Function |
| :--- | :--- | :--- | :--- | :--- |
| **`bg-canvas`** | `--color-canvas` | `#f8fafc` (`neutral-50` / `slate-50`) | `#09090b` (`neutral-950` / `zinc-950`) | Main background of the entire viewport. |
| **`bg-surface`** | `--color-surface` | `#ffffff` (`white`) | `#18181b` (`neutral-900` / `zinc-900`) | Main container, cards, modal dialogs, dropdowns. |
| **`bg-surface-raised`** | `--color-surface-raised` | `#f1f5f9` (`neutral-100` / `slate-100`) | `#27272a` (`neutral-800` / `zinc-800`) | Wells, code blocks, form inputs, badge container. |
| **`border-subtle`** | `--color-border-subtle` | `#e2e8f0` (`neutral-200` / `slate-200`) | `#27272a` (`neutral-800` / `zinc-800`) | Card borders and standard dividers. |
| **`border-strong`** | `--color-border-strong` | `#cbd5e1` (`neutral-300` / `slate-300`) | `#3f3f46` (`neutral-700` / `zinc-700`) | Border on hover, active input, modal header. |

---

### B. Semantic Accent & Feedback Tokens

Color is not random decoration; every accent is tied directly to an operational status:

| Semantic Token | Text Token | Background Token | Border Token | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Brand Primary** | `text-white`<br>`dark:text-neutral-950` | `bg-neutral-900`<br>`dark:bg-white` | `border-neutral-900`<br>`dark:border-white` | Main CTA button, active tab. |
| **Success / Finance** | `text-emerald-700 dark:text-emerald-400` | `bg-emerald-50 dark:bg-emerald-950/40` | `border-emerald-200 dark:border-emerald-800` | Paid transactions, incoming balance, account verification. |
| **VIP / Warning** | `text-amber-800 dark:text-amber-400` | `bg-amber-50 dark:bg-amber-950/40` | `border-amber-200 dark:border-amber-800` | VIP membership, trial expiration, important tips. |
| **Destructive** | `text-rose-700 dark:text-rose-400` | `bg-rose-50 dark:bg-rose-950/40` | `border-rose-200 dark:border-rose-800` | Permanent delete, refund, dispute, cancel. |
| **Studio / Flow** | `text-indigo-700 dark:text-indigo-400` | `bg-indigo-50 dark:bg-indigo-950/40` | `border-indigo-200 dark:border-indigo-800` | Visual builder, landing page blocks, webhook. |

---

### C. Spacing Scale (4px / 8px Base Grid)

Do not use arbitrary margins or gaps (`gap-7`, `mt-9`, `p-[13px]`). All spacing must follow 4px/8px multiples:

| Token | Pixel Value | Tailwind Class | Standard Usage |
| :--- | :--- | :--- | :--- |
| `--space-1` | 4px | `p-1`, `gap-1` | Micro padding on an icon wrapper or status tag. |
| `--space-2` | 8px | `p-2`, `gap-2` | Spacing between the icon and text label on a button. |
| `--space-3` | 12px | `p-3`, `gap-3` | Padding inside small buttons, spacing between form inputs. |
| `--space-4` | 16px | `p-4`, `gap-4` | **Standard mobile card padding**, spacing between small cards. |
| `--space-6` | 24px | `p-6`, `gap-6` | **Standard desktop card padding**, grid column gap. |
| `--space-8` | 32px | `p-8`, `gap-8` | Hero card / dashboard section padding. |
| `--space-12` | 48px | `py-12`, `gap-12` | Spacing between large sections on a landing page. |

---

### D. Concentric Border-Radius Tokens

Child element corners must be concentric to their parent container:

$$R_{\text{inner}} = \max(0, R_{\text{outer}} - \text{padding})$$

| Token | Value | Tailwind | Application |
| :--- | :--- | :--- | :--- |
| `--radius-sm` | 4px | `rounded-xs` / `rounded-sm` | Micro badge, small button inside a well. |
| `--radius-md` | 6px | `rounded-md` | List sub-item inside a level-2 card. |
| `--radius-lg` | 8px | `rounded-lg` | Form input, button, badge, hairline panel. |
| `--radius-xl` | 12px | `rounded-xl` | Main Level-1 card, modal dialog, hero action. |
| `--radius-2xl` | 16px | `rounded-2xl` | **Upper limit** for large cards/photos; do not use for ordinary panels. |
| `--radius-full` | 9999px | `rounded-full` | Round avatar, pill status badge. |

**The radius ceiling is 16px, and only for large objects (product cards, photos, modals).** Panels, sections, and ordinary cards stop at 8–12px. The `SIG-01` signature lowers this ceiling to 8px. A large radius is used to mask weak hierarchy — if you need 24px, fix the layout, not the radius.

---

### E. Elevation & Shadows (Soft & Clean)

Do not use dirty pitch-black shadows. Use a soft, layered ambient shadow:

| Token | Tailwind | CSS Value |
| :--- | :--- | :--- |
| **`shadow-2xs`** | `shadow-2xs` | `0 1px 2px rgba(15, 23, 42, 0.04)` |
| **`shadow-xs`** | `shadow-xs` | `0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)` |
| **`shadow-sm`** | `shadow-sm` | `0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.04)` |
| **`shadow-md`** | `shadow-md` | `0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.03)` |

---

## 2. Component Primitives Specification

> The project's real component registry is in `docs/ui-manifest.json` (see [UI Consistency & Memory Law](./ui-consistency-memory.md)). The specification below is the minimum contract; if a component already exists in the manifest, extend it through variants, not duplication.

Every app built must use these uniform primitive components:

### A. Button Primitive (Tactile & One-Word)

```html
<!-- 1. Primary Button (Main Action) -->
<button
  type="button"
  class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
         bg-neutral-900 text-white dark:bg-white dark:text-neutral-950
         hover:bg-neutral-800 dark:hover:bg-neutral-100
         hover:scale-[1.02] active:scale-[0.98]
         transition-all duration-150 ease-out
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500
         shadow-2xs hover:shadow-xs
         disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
>
  <AppIcon name="plus" class="w-4 h-4" />
  <span>Add</span>
</button>

<!-- 2. Secondary Button (Supporting Action) -->
<button
  type="button"
  class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
         bg-white text-neutral-800 border border-neutral-200 dark:bg-neutral-900 dark:text-neutral-200 dark:border-neutral-800
         hover:bg-neutral-50 dark:hover:bg-neutral-800/80 hover:border-neutral-300 dark:hover:border-neutral-700
         hover:scale-[1.01] active:scale-[0.98]
         transition-all duration-150 ease-out
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500
         shadow-2xs"
>
  <span>Filter</span>
</button>

<!-- 3. Icon-Only Action Button (For Table Rows / Header) -->
<button
  type="button"
  aria-label="Copy"
  title="Copy"
  class="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
>
  <AppIcon name="copy" class="w-4 h-4" />
</button>
```

---

### B. Badge & Status Pill Primitive

```html
<!-- Success / Verified -->
<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800">
  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
  <span>Paid</span>
</span>

<!-- Warning / Pending -->
<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800">
  <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
  <span>Pending</span>
</span>
```

---

### C. Input Field Primitive

```html
<div class="space-y-1.5">
  <label class="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
    Product Name
  </label>
  <input
    type="text"
    class="w-full px-3.5 py-2.5 rounded-xl text-sm
           bg-neutral-50 dark:bg-neutral-900
           border border-neutral-200 dark:border-neutral-800
           text-neutral-900 dark:text-neutral-100
           placeholder:text-neutral-400 dark:placeholder:text-neutral-500
           focus:bg-white dark:focus:bg-neutral-950
           focus:border-indigo-500 dark:focus:border-indigo-400
           focus:outline-none focus:ring-3 focus:ring-indigo-500/15
           transition-all duration-150"
    placeholder="e.g. Ebook Mastering Vue 3"
  />
</div>
```

---

### D. Card / Container Primitive (Rule of 2 Levels)

```html
<!-- Level 1: Primary Card -->
<div class="p-5 @sm:p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-2xs">
  <h3 class="text-base font-bold tracking-tight text-neutral-900 dark:text-neutral-100 mb-4">
    Discount Coupon
  </h3>

  <!-- Level 2: Interactive Well (Sub-item) -->
  <div class="p-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-800/60 border border-neutral-200/60 dark:border-neutral-700/40 flex items-center justify-between">
    <div class="flex items-center gap-2">
      <span class="font-mono font-semibold text-sm text-neutral-900 dark:text-neutral-100 tracking-wider">HEMAT50</span>
      <span class="text-xs text-neutral-500">50% Off</span>
    </div>
    <button type="button" class="text-xs font-medium text-rose-600 hover:underline">Delete</button>
  </div>
</div>
```

---

## 3. Responsive Layout & Open Grid Architecture

1. **Public Container (max `1240px`) vs App Workspace (`w-full`)**:
   - **Public Pages / Directory**: On desktop use a container with a `1240px` ceiling; text-based editorial pages use the `max-w-6xl` rail (`1152px`) with `md:border-x`. *Flat hairline* cards, not stacked boxes. At 1440px+ content must not stretch.
   - **Dashboard & Admin Workspace**: Must be **full viewport (`w-full`)** with a left sidebar + sticky top header (`h-14`), separated into distinct sub-URLs per functional domain.
2. **Asymmetric 2-Column Forms (Anti-Dead-Whitespace)**:
   - Do not let a left-aligned desktop form leave dead space on the right; fill it with a **Live Preview + Input Tips** sidebar (for public forms) or a **Context Panel + Upload/Publish** panel (for the admin workspace).
3. **Hairline-Based Asymmetric Grid (Anti-Monotonous Cards)**:
   Use a grid with varied information weight (`grid grid-cols-1 md:grid-cols-3` with `md:divide-x md:divide-slate-200`), not three shadowed cards. The main feature takes 2 columns, the supporting one 1 column. The preferred alternative: an open section with whitespace + hairline, no boxes at all. See [Open Layout Law](./open-layout-mobile-first.md).
4. **Mobile Bottom Sheet Clearance**:
   In a mobile app with a bottom navigation bar:
   ```css
   .has-bottom-nav {
     padding-bottom: calc(56px + env(safe-area-inset-bottom, 16px));
   }
   ```
5. **Container Queries (`@container`)**:
   Every independently designed card must use the `@sm:`, `@md:`, `@lg:` prefixes to adapt to its container width, not the browser window width.

---

## 4. Signature Style Presets (SIG-01 Warm Amber Editorial)

The default system above is the neutral foundation. On top of it, this skill stores **named style presets** chosen per brief. The first preset is **SIG-01 Warm Amber Editorial**: a **warm, editorial, and local** character for commerce platforms, creator SaaS, storefront builders, or fintech-adjacent dashboards. This preset does not replace the token architecture; it narrows the choices so a page immediately has an identity.

This is one style, not the only one. The registry and selection rules are in [`style-library.md`](./style-library.md); new styles are added via [`style-template.md`](./style-template.md).

Full guide: [`signature-taste-warm-amber.md`](./signature-taste-warm-amber.md). Import-ready tokens: [`assets/design-system-warm-amber.css`](../assets/design-system-warm-amber.css).

### A. Core Overrides

| Token | Value | Note |
| :--- | :--- | :--- |
| `--color-brand` | `#d97706` | The only brand accent. |
| `--color-brand-hover` | `#b45309` | Link hover and pressed accent. |
| `--color-brand-accent` | `#f59e0b` | Accent button, badge, glow, marquee. |
| `--color-brand-light` | `#fef3c7` | Soft badge, highlighter, selected tint. |
| `--color-dark` | `#0f172a` | Headline, primary button, dark band. |
| `--color-canvas` | `#f8f9fb` | Marketing canvas; workspace `#f8fafc`. |
| `--color-surface` | `#ffffff` | Panels and cards. |
| `--color-border` | `#e2e8f0` | Standard hairline. |
| `--color-text-secondary` | `#475569` | Body copy. |
| `--color-text-tertiary` | `#64748b` | Metadata. |

Semantic support remains: Emerald (success), Amber (warning/VIP), Rose (destructive), Sky (info), Indigo (studio). **Violet is forbidden as a brand or dominant color.**

### B. Radius: 8px Ceiling

```css
--radius-xs: 2px;
--radius-sm: 4px;
--radius-md: 6px;
--radius-lg: 8px;
--radius-xl: 8px;
--radius-2xl: 8px;
--radius-3xl: 8px;
--radius-4xl: 8px;
--radius-full: 9999px; /* status pill only */
```

The single exception: the **sticky note** (`16px`) because it is a physical paper object, not a UI panel. Do not raise ordinary card radius to 16–24px.

### C. Chrome and Layout

| Token | Value | Note |
| :--- | :--- | :--- |
| `--header-height` | `60px` | Sticky public/dashboard header. |
| `--mobile-bar-height` | `56px` | Bottom bar + `safe-area-inset-bottom`. |
| `--container-max-width` | `1240px` | Wide public shell. |
| `--rail` | `1152px` | `max-w-6xl` editorial rail. |
| `--measure` | `896px` | `max-w-4xl` for text and the hero. |

Public section: `w-full border-b border-slate-200/80 px-0 sm:px-6 lg:px-8`, then the rail `max-w-6xl mx-auto md:border-x md:border-slate-200/80`, then the content `max-w-4xl mx-auto px-4 py-10 sm:py-16`. Full-edge mobile. Dashboard: app shell `h-dvh w-full`, docked sidebar, `#f8fafc` canvas, `h-14` sticky header, bottom bar clearance `pb-20 md:pb-8`.

### D. Typography

- **Sans**: Plus Jakarta Sans, variable `200 800`. Headings use 800 (not fake 900), `tracking-tight`; body `slate-600`; body size 14–16px.
- **Mono**: JetBrains Mono / `ui-monospace` for prices, percentages, dates, `01` indexes, usernames, coupon codes.
- Hero `clamp(1.65rem, 4.2vw, 4.25rem)`, line-height `1.15`; section H2 `1.5rem → 2.25rem`; micro label `10–12px uppercase tracking-wider`.

### E. Usage in Code

```css
/* main.css */
@import "tailwindcss";
@import "./design-system-warm-amber.css";
```

```html
<!-- Public section with hairline rail -->
<section class="wa-section">
  <div class="wa-rail">
    <div class="wa-measure">
      <span class="wa-kicker">Why us</span>
      <h2 class="wa-title">One system, <span class="wa-title-accent">ready to sell</span></h2>
      <p class="wa-lede">A one-line supporting sentence.</p>
      <a class="wa-btn wa-btn-primary" href="/mulai">Start free</a>
    </div>
  </div>
</section>
```

Do not half-mix this preset with the neutral default. Choose one system per page, then keep it consistent across all sections. If the brief does not fit `SIG-01`, do not force it: use the neutral foundation or add a new style to the [Style Library](./style-library.md).
