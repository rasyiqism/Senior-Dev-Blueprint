# SIG-01 — Warm Amber Editorial (SitusBisnis)

> Part of the [Signature Style Library](./style-library.md). This is **one named style**, not the skill's only look. Use it when the brief fits; otherwise choose another style or the neutral foundation. Do not mix two signature styles in one page.
>
> **Bounded by the [Open Layout & Mobile-First App Law](./open-layout-mobile-first.md).** This style already prefers hairline rails, but it may never be used to justify section-wrapping cards, card-in-card, card islands on a grey canvas, or non-full-edge mobile. When the two disagree, the Open Layout Law wins.

This is the house style extracted from the **SitusBisnis** product surface: a warm, editorial, hairline-ruled SaaS/commerce interface that feels hand-built for an Indonesian small-business audience. It is not a template. It is a repeatable system: **slate structure, amber soul, type-led heroes, and hairline rails instead of floating card islands.**

Use this style when the brief is a commerce/SaaS platform, a creator-economy product, a storefront builder, a fintech-adjacent dashboard, or any product that must feel **trustworthy, warm, and locally grounded** without becoming cute or corporate-sterile.

> Copy the pattern, not the pixels. Never lift SitusBisnis copy, logos, photographs, or exact illustrations.

---

## 1. Eleven Signature Laws

1. **Amber is the only brand accent.** Slate carries structure, amber carries life. No violet, lavender or neon gradient as the brand color.
2. **Hairline rails, not floating islands.** Sections live inside a centered rail with 1px vertical rules on desktop and full-edge panels on mobile. Default separators: whitespace → hairline → full-bleed band. A card is only for a discrete object.
3. **8px is the radius ceiling.** Buttons, inputs, cards, modals and badges all stop at 8px. Pills (`9999px`) are only for status and the marquee. No 16–24px "soft blob" cards.
4. **The hero is type, light and rhythm — not a stock photo.** A black headline, one amber phrase, a highlighter stroke, a quiet analytics ground. No 3D mockup floating on the right.
5. **One idea per screen.** A section holds one thought, one composition, one action. Sections are separated by a hairline, not by a wall of empty space.
6. **Editorial scale, compact body.** Headings are heavy (`font-extrabold`/`font-black`) and tight (`tracking-tight`); supporting copy stays small, calm and readable (`text-xs`/`text-sm` → `text-base` on desktop).
7. **Numbers speak in mono.** Prices, counts, percentages, dates, usernames, kode kupon and index numbers use the mono face with tight tracking.
8. **Tactile by 1–2px.** Links and cards lift; buttons press; icons scale; arrows travel. Nothing tilts, spins or bounces for decoration.
9. **Warm light, dark authority.** Public pages are white/slate with amber light; the closing CTA flips to `slate-950` with an amber halo. Dark is a moment, not the default.
10. **One accessible path.** Amber focus rings, 44px touch targets, `prefers-reduced-motion` rest states, and labels that never rely on color alone.
11. **Mobile first, like an app.** Design the 390px screen before the desktop one. Full-edge sections, thumb-zone actions, bottom sheets, snap rails, and an app shell — not a desktop layout squeezed onto a phone.

---

## 2. Palette: Warm Amber Over Slate

### Brand and structure

| Role | Token | Hex | Use |
| :--- | :--- | :--- | :--- |
| Brand | `--color-brand` | `#d97706` | Links, active icons, primary accent text, focus border. |
| Brand hover | `--color-brand-hover` | `#b45309` | Link hover, pressed accent. |
| Brand accent | `--color-brand-accent` | `#f59e0b` | Buttons, bars, badges, glows, marquee stickers. |
| Brand light | `--color-brand-light` | `#fef3c7` | Soft badge fill, highlighter wash, selected row tint. |
| Ink | `--color-dark` | `#0f172a` | Headlines, primary buttons, dark bands. |
| Ink deep | `--color-dark-hover` | `#020617` | Hover on dark actions, footer band. |
| Ink surface | `--color-dark-surface` | `#1e293b` | Cards on dark, illustration bodies. |

### Neutrals

| Role | Token | Hex |
| :--- | :--- | :--- |
| Canvas (marketing) | `--color-background-secondary` | `#f8f9fb` |
| Canvas (workspace) | `--color-background-secondary` | `#f8fafc` |
| Surface | `--color-surface` | `#ffffff` |
| Raised well | `--color-surface-raised` | `#f1f5f9` |
| Border | `--color-border` | `#e2e8f0` |
| Border light | `--color-border-light` | `#f1f5f9` |
| Border strong | `--color-border-strong` | `#cbd5e1` |
| Text primary | `--color-text-primary` | `#0f172a` |
| Text secondary | `--color-text-secondary` | `#475569` |
| Text tertiary | `--color-text-tertiary` | `#64748b` |
| Text inverse | `--color-text-inverse` | `#ffffff` |

### Functional accents (supporting only, never brand)

| Meaning | Text | Background | Border |
| :--- | :--- | :--- | :--- |
| Success / paid | `emerald-700` | `emerald-50` | `emerald-200` |
| Warning / VIP | `amber-800` | `amber-50` | `amber-200` |
| Danger / delete | `rose-700` | `rose-50` | `rose-200` |
| Info / technical | `sky-700` | `sky-50` | `sky-200` |
| Studio / builder | `indigo-700` | `indigo-50` | `indigo-200` |

> The source site uses a single `violet-50` micro-tag. In this skill, **replace it with `indigo`**. Violet remains banned as a brand or dominant color.

### Pastel support palette (sticky notes, stickers, category dots)

`#FEF9C3` (butter), `#E0F2FE` (sky), `#FCE7F3` (blush), `#FDE047` (lemon), `#A5B4FC` (periwinkle), `#FCA5A5` (coral), `#6EE7B7` (mint), `#93C5FD` (ice).

Rules: a pastel may hold an **icon or a label**, never body text; pair it with `slate-900` ink and a `slate-900/80` hairline; use at most three pastels in one composition.

### Shadows (ambient, slate-tinted)

```css
--shadow-xs: 0 1px 2px rgba(15, 23, 42, 0.04);
--shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);
--shadow-md: 0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04);
--shadow-lg: 0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.03);
```

Accent actions may add `0 4px 12px rgba(217, 119, 6, 0.25)`; hover deepens it to `0 6px 18px rgba(217, 119, 6, 0.35)`. Never use black-heavy or colored neon shadows.

A ready-to-import token file lives at [`assets/design-system-warm-amber.css`](../assets/design-system-warm-amber.css).

---

## 3. Typography: Plus Jakarta Sans + Mono

| Role | Face | Size / weight | Notes |
| :--- | :--- | :--- | :--- |
| Hero H1 | Plus Jakarta Sans | `1.65rem` → `4.25rem`, weight 800 | `tracking-tight`, `leading-[1.15]`, max `4xl` measure. |
| Section H2 | Plus Jakarta Sans | `1.5rem` → `2.25rem`, weight 800 | Centered for feature/FAQ, left for editorial lists. |
| Card H3 | Plus Jakarta Sans | `1rem` → `1.25rem`, weight 800 | One or two lines, `leading-snug`. |
| Body | Plus Jakarta Sans | `0.875rem` → `1rem`, weight 400–500 | `text-slate-600`, `leading-relaxed`. |
| Micro label | Plus Jakarta Sans | `10px` → `12px`, weight 800 | `uppercase tracking-wider`; amber-800 on amber-50. |
| Data / index | JetBrains Mono | `0.75rem` → `2rem` | Prices, counts, `01`, `Rp`, `%`, usernames. |

Rules:
- Load the variable font once (`font-display: swap`, preload the woff2). Declare the real range (`200 800`); do not fake a 900.
- A heading may repeat one short phrase in amber, but the amber phrase must be a **noun or a benefit**, not a whole sentence.
- Avoid long introductory paragraphs. One subtitle line per header is enough.
- A heading's grey half must be its own sentence, never a run-on into the amber half.

---

## 4. The Hairline Rail Layout

### Public page skeleton

```
viewport
└─ section  w-full px-0 sm:px-6 lg:px-8  border-b border-slate-200/80
   └─ rail  max-w-6xl mx-auto  md:border-x md:border-slate-200/80
      └─ content  max-w-4xl|5xl mx-auto px-4 sm:px-6  py-10 sm:py-16
```

- **Mobile is full-edge.** Sections drop the side padding and the vertical rail lines; the panel touches both edges.
- **Desktop is ruled.** `max-w-6xl` (1152px) outer rail with `border-x`; content inside is `max-w-4xl` (896px) or `max-w-5xl` (1024px).
- **Sections are separated by `border-b`.** No giant `py-32` gaps, no drop-shadow "section cards".
- **The page container is 1240px max** for the wider public shell; the editorial rail stays at `max-w-6xl`.
- **Header height is 60px**, mobile bottom bar is **56px**, mobile safe-area padding is always added.
- **One section per screen.** A section holds one composition and grows only with real content.

```html
<section class="w-full border-b border-slate-200/80 px-0 sm:px-6 lg:px-8">
  <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 md:border-x md:border-slate-200/80">
    <div class="mx-auto max-w-4xl space-y-4">
      <h2 class="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">…</h2>
      <p class="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">…</p>
      <!-- one composition -->
    </div>
  </div>
</section>
```

### App workspace skeleton

```
h-dvh w-full flex overflow-hidden
├─ sidebar  (docked, border-r, full height)
└─ canvas   (flex-1, overflow-y-auto, bg-slate-50)
   ├─ sticky header  h-14  border-b  (title left, contextual action right)
   ├─ content  p-0  (hairline sections, no nested card shells)
   └─ mobile bottom nav  h-14  + pb-20 safe area
```

- Header-first: the active tab title and its primary action live in the top header. Do not repeat the title inside the body.
- Dashboard canvas is `#f8fafc`; panels are white with `border-slate-200` hairline and 8px radius.
- KPI rows use `divide-x` hairlines, not four detached cards with thick shadows.
- Mobile: full-bleed panels, a horizontal snap rail for KPIs, a 5-column bottom bar with one elevated center action.
- Keep `main` scrollable, never the `body`; add `pb-20 md:pb-8` for the bottom bar.

---

## 5. The Hero Recipe

The SitusBisnis hero is a **type-led editorial hero with an analytics ground**. Recreate the structure, not the exact SVG.

### Layers (back to front)

1. **Dot grid** — `radial-gradient(#94a3b8 1.15px, transparent 1.15px)` at `24px × 24px`, opacity ~0.35, masked to fade at top and bottom.
2. **Warm glow** — one soft amber radial (`amber-300/30` → transparent), blurred `3xl`, centered behind the headline. Never more than one.
3. **Analytics wave** — a full-width SVG trend line with an amber area fill, one dashed comparison line, and two or three glowing data nodes. This is the product's *subject* (revenue, growth, reach), not generic decoration.
4. **Quiet watermarks** — a few monospaced glyphs (`Rp`, `$`, `%`, a mini bar chart, a share node, a QR frame) at 20–28% opacity, distributed near the edges. Three or four, never a confetti field.
5. **The headline** — centered, `max-w-4xl`, one phrase in amber gradient, a rotated `amber-200/70` highlighter bar behind it, and one hand-drawn SVG underline that draws on load.
6. **Subtitle** — one line, `slate-600`, `max-w-2xl`.
7. **Actions** — primary dark slate (`#0f172a`), secondary white with a `slate-200` border. Both 44px+ tall, `rounded-xl`, `font-extrabold`, `hover:-translate-y-0.5`, `active:scale-95`.

### Entrance

- Three elements only: headline (0s), subtitle (0.12s), actions (0.24s).
- `opacity 0 → 1`, `translateY(10px) → 0`, `0.65s cubic-bezier(0.16, 1, 0.3, 1)`.
- Underline stroke draws once at ~0.35s.
- Everything rests under `prefers-reduced-motion: reduce`.
- The hero's LCP is text. Do not preload a hero image that does not exist; preload the font instead.

### Hero anti-patterns

- A 3D dashboard mockup floating on the right.
- A stock office photo behind a SaaS headline.
- Five competing glows, blobs or gradient meshes.
- A badge, three trust logos, two buttons and a carousel all in the first screen.
- An animated gradient headline that never stops. One slow shimmer is allowed at most.

---

## 6. Section Recipes

### A. Numbered horizontal rail ("Why us", 5 points)

- Header row: pastel amber badge on the left, a flexible hairline (`bg-gradient-to-r from-amber-300/65 via-slate-200`) in the middle, two 40px arrow buttons on the right.
- Body: a single `overflow-x-auto snap-x snap-mandatory` rail with `divide-x divide-slate-200/80`.
- Each card: `w-[82%] sm:w-[320px] md:w-[330px]`, `font-mono` index (`01`), a small pastel tag, a heavy `h3`, a 2–3 line description, and one `check` line with an amber icon.
- Desktop keeps the rail horizontal (it reads as a ledger), never converts to a 2×2 card grid.
- Arrows scroll by one card width; a trailing spacer prevents an orphan divider.

### B. Sticky-note feature trio

- Three notes in butter, sky and blush. Slight rotation (`-1deg`/`+1deg`), hairline border, `rounded-2xl` is allowed **only here** because a paper note is not a UI card.
- A small "tape" label sits on the top edge, rotated the other way, in a mono uppercase micro-type.
- `hover:rotate-0 hover:-translate-y-1 hover:shadow-lg`; the note settles flat under the pointer.
- Mobile: horizontal snap rail. Desktop: three columns of equal height.
- One annotation above the notes (lightbulb + hand-drawn arrow), never one per note.

### C. Category marquee

- Three rows, alternating directions, continuous and slow.
- Each item: a colorful circular sticker with a hard 1.5px offset shadow and a thin outlined white pill.
- Edge fade masks on both sides (`from-[canvas] to-transparent`), so the rail dissolves instead of clipping.
- Pause on hover; freeze completely under reduced motion.
- Rows are duplicated for seamless looping; hide the duplicate from assistive tech.

### D. Dark CTA band

- `bg-slate-950`, one amber halo (`bg-amber-500/10 blur-3xl`) behind the illustration.
- Left: two-line headline, white with one amber phrase; one white button with an amber arrow; one small `slate-400` reassurance line.
- Right: a line-art editorial illustration (creator → parcel → recipient) with a dashed arc and one 4.2s float. No stock photo, no device mockup.
- Order flips on mobile: illustration first, copy second.

### E. FAQ hairline accordion

- `divide-y divide-slate-200/80` and `border-y`; no card-per-question.
- Each trigger is a full-width 44px row: question left, a small circular chevron right.
- Open state: chevron rotates `180deg`, circle turns `amber-100`/`amber-800`.
- Answer: `text-sm text-slate-600`, one short paragraph.
- One "more help" line at the bottom with an amber link.

---

## 7. Component Recipes

### Buttons

| Variant | Background | Text | Border | Hover |
| :--- | :--- | :--- | :--- | :--- |
| Primary | `#0f172a` | white | none | `#020617`, `-translate-y-0.5`, `shadow-md` |
| Accent | `linear-gradient(135deg,#f59e0b,#d97706)` | white or `slate-950` | none | deepen gradient, amber glow, `-translate-y-0.5` |
| Secondary | white | `slate-700` | `slate-200` | `slate-50`, `slate-300`, `slate-950` |

- Radius 8px (`rounded-lg`) or 12px (`rounded-xl`) for hero actions; never a 24px pill button.
- Height: 36–40px on desktop, **44px minimum on touch**.
- `active:scale-95`, `transition-all duration-150`.
- Focus: `focus-visible:ring-2 focus-visible:ring-amber-500/40` or a 3px `rgba(217,119,6,0.15)` ring on inputs.
- The accent button is for conversion only. Do not put two amber buttons in one view.

### Inputs

- White surface, 1px `#cbd5e1`, 8px radius, `0.625rem 0.875rem` padding, 14px text.
- Focus: border `#d97706` + `box-shadow: 0 0 0 3px rgba(217,119,6,0.15)`.
- Label above, 12px semibold; error text below in `rose-600`; no placeholder-only labels.

### Cards

- White, 1px `#e2e8f0`, 8px radius, `shadow-xs`, `transition: all 0.2s cubic-bezier(0.16,1,0.3,1)`.
- Hover: border `#cbd5e1`, `shadow-md`.
- Linked cards lift `-2px`; images inside zoom `1.02–1.03`.
- **A card is for a discrete object** (a product, an article, a selectable item, a modal). Never for a section, a form, a stat, or a page panel. Data rows use `divide-y`; KPI rows use `divide-x`.
- No card-in-card. If you need a third layer, fix the typography and spacing instead.
- On mobile, cards that still make sense go full-edge (no `mx-4` floating card); repeated cards become a snap rail.

### Badges

```html
<span class="inline-flex items-center gap-1.5 rounded-md border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
  <AppIcon name="sparkles" class="h-3 w-3" />
  BARU
</span>
```

- Micro-type: 10–11px, uppercase, `tracking-wider`, weight 800.
- Status pills use `rounded-full`; category labels may use `rounded-md`.
- Color never carries the meaning alone: pair with a word or icon.

### Navigation

- Sticky, `bg-slate-100/70 backdrop-blur-md`, inner rail `bg-white/95`, 1px bottom border.
- Active item: `text-slate-950 font-bold` + a 2px `amber-600` bottom border.
- Idle icon: `slate-400`; hover/active: `amber-600`.
- Desktop nav is centered between logo and actions; mobile gets a horizontally scrolling sub-nav under the bar.
- The mobile bottom bar has five slots and one elevated 48px center FAB: amber gradient, a 3.5px white ring, and a soft amber shadow. Active label is `amber-700`, 10px.

### Icons

- One custom stroke SVG family, `viewBox="0 0 24 24"`, `stroke-width` 1.5–2, round caps and joins.
- Optional duotone fills at 0.15–0.25 opacity for depth.
- Never raw emoji. Never a redrawn third-party logo. Use the project's `<AppIcon>`.

---

## 8. Motion Budget

| Motion | Timing | Easing |
| :--- | :--- | :--- |
| Button / link hover | 150–200ms | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Card lift | 200ms | same |
| Hero entrance | 650ms, 0 / 0.12 / 0.24s stagger | same |
| Underline draw | 1100ms, 350ms delay | same |
| Data-node pulse | 3.6s loop | ease-in-out |
| Ambient glow / wave breathe | 8–12s loop | ease-in-out |
| Grid drift | 20s loop | linear |
| Marquee | 24–28s loop | linear |

Rules:
- Animate only `transform` and `opacity`; never `width`, `height`, `top` or `margin`.
- `will-change` only on the few elements that actually loop; remove it after.
- Every loop must pause on hover where it makes sense; every loop longer than 5s needs a pause control if it carries information.
- No scroll-jacking, no per-section fade-in-on-scroll, no text parallax, no random blinking.
- Under `prefers-reduced-motion: reduce`: no entrance transform, no ambient loop, no marquee movement, no draw animation; content is visible immediately.
- Clean up every timer, observer and RAF in `onBeforeUnmount()`.

---

## 9. Responsive Rules

- **390px:** full-edge sections, one column, buttons full width where they are the main action, type `1.65rem` hero / `1.5rem` section, horizontal snap rails for repeated cards, bottom bar + safe-area padding.
- **768px:** two-column splits stack text first; the rail regains side breathing room.
- **1024px+:** hairline rail with `border-x`; header nav visible; sticky header; dense but calm.
- **1440px:** the rail stays `max-w-6xl`; do not stretch content to the viewport edges.
- Every repeated row on mobile is a snap rail with a hint of the next item visible (70–85% width), never a cramped 2×2 grid.
- Touch targets: 44×44px minimum. Tables keep `<table>` inside `overflow-x-auto`; never fake a table with divs.

---

## 10. Performance Habits (Borrowed From the Source)

- Preload the display font; `font-display: swap`.
- No hero bitmap for a type-led hero; the LCP is the headline.
- Code-split below-the-fold sections and mount them after interaction, intersection, or a short idle fallback.
- Use `content-visibility: auto` with a correct `contain-intrinsic-size` on long below-fold blocks.
- Reserve exact dimensions for images and skeletons; CLS target `0`.
- Hide horizontal scrollbars on snap rails; keep keyboard and touch scrolling.
- Use `IntersectionObserver` for marquees and loops; stop RAF when off-screen.
- Respect the user's bandwidth: no autoplaying video, no giant WebGL scene for a commerce page.

---

## 11. Do / Don't

**Do**
- Lead with the product's real subject: revenue trend, growth, orders, reach.
- Use one amber accent, slate neutrals and one dark closing band.
- Let the headline carry the first screen.
- Use hairlines to organize, not boxes to decorate.
- Keep the radius at 8px and the shadows slate-tinted.
- Write data in mono; write prose in the humanist sans.
- Give every interactive element a hover, focus, press and disabled state.

**Don't**
- Use violet, lavender or neon cyan/pink as the brand.
- Float every panel on a grey canvas with a fat shadow.
- Round cards to 16–24px and call it "modern".
- Put a 3D laptop mockup in the hero of a commerce tool.
- Stack five gradient blobs behind the headline.
- Mix five pastels into a single section.
- Use stock photos of "happy business people" as the main visual.
- Animate a section every time it enters the viewport.
- Copy SitusBisnis's exact copy, logo, illustrations or photographs.

---

## 12. Adoption Checklist

- [ ] Palette uses `#d97706`/`#f59e0b` on `#f8f9fb`/white with `#0f172a` ink; no violet brand.
- [ ] Radius never exceeds 8px except pills and the sticky-note composition.
- [ ] Public sections sit in the `max-w-6xl` rail with `md:border-x`; mobile is full-edge.
- [ ] Sections are separated by `border-b border-slate-200/80`, not giant gaps.
- [ ] Hero is type-led with one amber phrase, one highlighter, one drawn underline and one analytics ground.
- [ ] One idea and one primary action per screen.
- [ ] Headings weight 800, `tracking-tight`; body `slate-600`; data in mono.
- [ ] Buttons: dark primary, amber accent, white secondary; 44px touch; amber focus ring.
- [ ] No section is wrapped in a card; no card-in-card; no stat-KPI card grid. Data rows use `divide-y`, KPI rows use `divide-x`.
- [ ] Designed at 390px first: every section full-edge, no `mx-4` floating cards, main action in the thumb zone, modal is a bottom sheet.
- [ ] Cards: white, 1px `slate-200`, 8px radius, `shadow-xs`; hover lifts 2px.
- [ ] Nav: sticky, blur, 2px amber underline for active; mobile bar with one elevated center action.
- [ ] Motion: 150–200ms micro, 650ms entrance, loops 2.5–4s or ambient 8s+, reduced-motion rest.
- [ ] Every loop stops off-screen; every timer/observer is cleaned up.
- [ ] All visuals render at 1440, 1024, 820, 768 and 390; no sideways scroll.
- [ ] Contrast `4.5:1`; labels visible; 44px targets; keyboard path intact.
- [ ] No stock photo passed off as the client's product, people or place.

---

## Source Notes

Extracted from the SitusBisnis public home, header/footer, dashboard overview and shared token layer. The source uses a few patterns that this skill deliberately tightens:

- The source sometimes uses `font-black` (900) while the variable face tops out at 800; this skill uses 800 as the real ceiling.
- The source uses one `violet-50` micro-tag; this skill substitutes `indigo-50`.
- The source uses a literal `✓` glyph in one card list; this skill uses `<AppIcon name="check" />`.
- The source allows pastel sticky notes to use larger radii; this is the only sanctioned exception to the 8px rule, because a paper note is a physical object, not a UI panel.
