# Open Layout & Mobile-First App Law

Two laws that apply to **every** style, every project, every page:

1. **Do not box up the screen.** A box must have a reason. The default is space, typography, and hairline rules—not stacks of bordered panels.
2. **Design at 390px first, as an app.** Desktop is the wide version of the same app, not the primary canvas shrunk down to a phone.

This document reinforces the layout section of [`ui-ux-craft.md`](./ui-ux-craft.md) and applies even when a signature style defines cards.

---

## 1. Anti-Box Doctrine: A Box Must Earn Its Place

Order of separators from most preferred to last resort:

| Priority | Tool | When to use |
| :--- | :--- | :--- |
| 1 | **Empty space** (`space-y`, padding, whitespace) | Default for almost all grouping. |
| 2 | **Hairline** (`border-b`, `divide-y`, `divide-x`) | Separating rows/columns that still belong to one group. |
| 3 | **Full-bleed band** (tint, `slate-950`, photo) | Separating large sections without a box. |
| 4 | **Well** (input, code, media) | Only when content needs an inset surface. |
| 5 | **Card** | Only for discrete objects that can be clicked/moved, or modals. |
| 6 | **Nested box** | Almost never. At most one well inside one card. |

### Hard rules

- **A section is not a card.** Do not wrap an entire section/form/panel in a bordered, rounded box.
- **One content group, at most one visible box.** If a border can be removed without losing meaning, remove it.
- **Do not stack border + shadow + background tint at once** except for modals/overlays that genuinely float.
- **Do not repeat cards for row data.** Use a `divide-y` list.
- **Do not use cards for statistics.** Use a `divide-x` hairline grid.
- **No card-in-card-in-card.** If you need three layers, the hierarchy is unclear—fix typography and spacing, not add more boxes.
- **Do not use boxes to hide weak hierarchy.** A box is not the solution for a title that is not firm.

### Example: wrong vs right

**Wrong — a section wrapped in a card, then another card:**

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

**Right — an open section, groups separated by hairlines:**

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

**Wrong — four KPI cards stacked with shadow:**

```html
<div class="grid grid-cols-2 gap-4">
  <div class="rounded-2xl border bg-white p-5 shadow-md">Revenue</div>
  <div class="rounded-2xl border bg-white p-5 shadow-md">Orders</div>
  …
</div>
```

**Right — one hairline row:**

```html
<div class="grid grid-cols-1 divide-y divide-slate-200/80 border-y border-slate-200/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
  <div class="px-4 py-5">Revenue</div>
  <div class="px-4 py-5">Orders</div>
  …
</div>
```

### When a box is still allowed

A box may be used only if it **carries an interaction boundary or media**:

- a product/article card that is clickable in its entirety;
- modals, dialogs, bottom sheets, popovers;
- code blocks, inputs, or media that need an inset surface;
- one important callout (at most one per section);
- a photo/video frame.

Outside those, choose space and hairlines.

---

## 2. Mobile-First App Law

### Design order

1. **390px** — arrange the complete information, actions, navigation, and states here.
2. **768px** — add columns only if the content truly needs them.
3. **1024px+** — add rails, sidebars, or hairline grids.
4. **1440px** — do not stretch. Content stays at `max-w-6xl` / `max-w-[1240px]`.

Do not design desktop first and then "shrink" it to phone. That produces a forced desktop layout, not an app.

### Traits of a mobile-first UI that feels like an app

- **App shell**: sticky top bar (`h-14`), scrollable content area, bottom tab bar, and `safe-area-inset-bottom`.
- **Primary actions in the thumb zone**: bottom bar, sticky action bar, or FAB—not only in the top-right corner.
- **Bottom sheet > centered modal** on touch screens. Drag handle, swipe-to-dismiss, snap.
- **Full-edge**: sections, lists, and panels stick to the left-right edge. No floating cards with `mx-4` and `rounded-2xl`.
- **Single column** at 390. Split only from 768.
- **Horizontal snap rail** for KPIs, categories, or repeated cards—not a 2×2 grid that eats half the screen.
- **Tap target ≥ 44px**, spacing between targets at least 8px.
- **No hover-only**: all important info is accessible via tap, press, long-press, or swipe.
- **Progressive hiding**: hide breadcrumbs, intro paragraphs, and secondary metadata on phone.
- **Tables stay `<table>`** inside `overflow-x-auto`; at most two concise rows per cell.
- **Native motion**: 150–250ms, sheet slide, page fade/slide, press scale; no scroll-jacking.
- **PWA hygiene** (when relevant): `manifest`, `theme-color`, touch icon, `overscroll-behavior`, safe area.

### Full-edge mobile, concretely

```html
<!-- Mobile section: no side margin, no radius -->
<section class="w-full border-b border-slate-200/80 px-0 md:px-6 lg:px-8">
  <div class="mx-auto max-w-6xl md:border-x md:border-slate-200/80">
    <div class="px-4 py-8 md:px-6 md:py-16">
      <!-- content -->
    </div>
  </div>
</section>
```

```html
<!-- Mobile data row: full-edge, hairline, not a card -->
<ul class="divide-y divide-slate-200/80 border-y border-slate-200/80">
  <li class="flex items-center gap-3 px-4 py-3.5">
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-semibold text-slate-950">Item name</p>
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

### Mobile 390 checklist

- [ ] No floating cards with side margins.
- [ ] All sections full-edge; text has enough inner padding.
- [ ] Primary actions are reachable by thumb.
- [ ] No 2×2 KPI grid; it is a rail or hairline.
- [ ] Modals on phone are bottom sheets, not centered dialogs.
- [ ] No hover-only or tooltip-only.
- [ ] Tap targets ≥ 44px; no adjacent targets < 8px.
- [ ] No horizontal scroll on the page (except intentional rails).
- [ ] The bottom bar does not cover content; clearance + safe area exist.
- [ ] Typography drops to 14–16px body, 24–28px headings; no unreadable micro text.

---

## 3. Desktop Is the Wide Version of the App

- Information and action order stay the same as mobile; desktop only adds columns and space.
- A sidebar only if it saves real navigation; otherwise top nav is enough.
- Use a **hairline grid** (`divide-x`, `border-b`) for panels and metrics—not card islands.
- Do not turn mobile rows into floating cards just because there is space.
- Content stays within a rail (`max-w-6xl`) or container (`max-w-[1240px]`); do not stretch to the full viewport.
- Whitespace is a luxury, not a box.

---

## 4. Anti-Patterns

- A section wrapped in a rounded card with shadow.
- A card inside a card inside a card.
- Every statistic gets its own bordered card.
- Four KPIs arranged 2×2 on phone.
- A centered modal on phone.
- `mx-4 rounded-2xl` cards on mobile.
- A form inside a panel inside a panel.
- Hover tooltip as the only way to see information.
- Border + shadow + tint used together for static content.
- Boxes used to hide weak typographic hierarchy.
- A desktop layout shrunk down, not a mobile layout widened.

---

## 5. Anti-Box Checklist

- [ ] Can this border be removed without losing grouping? If yes, remove it.
- [ ] Is this a section wrapped in a card? If yes, open it.
- [ ] Is there a card-in-card? Remove one layer.
- [ ] Does every KPI have its own card? Replace with a hairline rail.
- [ ] Is there border + shadow + tint at once on static content? Reduce it.
- [ ] Does mobile 390 look like an app, not a narrowed desktop?
- [ ] Are all sections full-edge on mobile?
- [ ] Is the primary action in the thumb zone?
- [ ] Is the phone modal already a bottom sheet?
- [ ] Is there a hover-only affordance? Add tap/press.
- [ ] Is there horizontal overflow?
- [ ] Does desktop stay open and not turn back into card islands?
