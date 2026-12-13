# Rasyiqi Performance, Lighthouse 100 & Lightweight Resource Hygiene

> **"I am a perfectionist: an application must not only look good and be secure, it must be super light, frugal with CPU & RAM, hit a Lighthouse score of 100, and comply with modern SEO & browser standards."**

This document defines the high-level engineering standard that ensures every web project built under the **Senior Dev Blueprint** reaches maximum resource efficiency and uncompromising performance.

---

## 1. The Perfectionist's Lighthouse 100 Mandate

Every public web page (landing page, catalog, blog, checkout) must target a perfect score:

```text
┌─────────────────────────────────────────────────────────────┐
│                      LIGHTHOUSE AUDIT                       │
├─────────────────┬─────────────────┬───────────────┬─────────┤
│ Performance 98+ │ Access. 100/100 │ Best Pract. 100│ SEO 100 │
└─────────────────┴─────────────────┴───────────────┴─────────┘
```

### Mandatory Core Web Vitals (CWV) Thresholds:
- **LCP (Largest Contentful Paint)**: $< 1.2\text{ seconds}$ (Absolute pass; the standard 2.5s threshold is considered too slow).
- **INP (Interaction to Next Paint)**: $< 100\text{ ms}$ (Instant interaction with no render-frame delay).
- **CLS (Cumulative Layout Shift)**: **$0.00$** (Zero layout shift when assets or fonts load).
- **TTFB (Time to First Byte)**: $< 200\text{ ms}$ (Helped by the in-memory SWR cache).

### Existing Apps: Baseline First, Delta Second

The absolute numbers above are **greenfield targets**. On an existing app they may be unreachable in one change, and claiming a pass without measuring is worse than reporting a gap.

1. Capture the baseline before editing: affected URL, device profile, LCP/INP/CLS, Lighthouse category scores, bundle size (gzip), and date.
2. Set a **delta budget**: no regression beyond 10% on the affected page; no new long task over 50ms; no new layout shift; no Lighthouse drop greater than 2 points.
3. Report `before → after → delta` with the tool and URL. If the tool cannot run, record `NOT RUN` and why.
4. If an absolute target cannot be met this cycle, record a waiver with owner, risk, mitigation, and expiry ([Rule Precedence & Waivers](./rule-precedence-waivers.md)); do not silently downgrade the target or claim it was met.

Full evidence contract: [Verification Evidence & Baseline Gates](./verification-evidence.md).

---

## 2. Core Web Vitals Optimization Law

### A. LCP Optimization (<1.2s):
1. **Hero Asset Preloading**:
   The image or poster video in the hero section must carry high-priority attributes:
   ```html
   <link rel="preload" as="image" href="/images/hero-banner.webp" fetchpriority="high" type="image/webp" />
   ```
2. **Font Preloading**:
   The primary font (`woff2`) must be loaded first with `font-display: swap` so text becomes readable immediately:
   ```html
   <link rel="preload" href="/fonts/plus-jakarta-sans.woff2" as="font" type="font/woff2" crossorigin />
   ```
3. **Eliminate Render-Blocking Resources**:
   - Tailwind v4 CSS is compiled optimally with no unused classes.
   - External analytics scripts (GTM, Meta Pixel, TikTok) must load via `defer` or `async` after the `requestIdleCallback` event.

---

### B. INP Optimization (<100ms):
1. **Anti-Long-Tasks**:
   No JavaScript execution may block the main thread for more than $50\text{ ms}$.
2. **Input Debouncing**:
   Text search, real-time filters, and resize listeners must be debounced (`150ms–250ms`) so the browser CPU is not overloaded when the user types fast.
3. **Use Web Workers / Micro-tasks**:
   Heavy computation (such as parsing giant CSVs or client-side image compression) must run in a background worker.

---

### C. CLS Zero Tolerance (CLS = 0.00):
1. **Explicit Aspect Ratio**:
   Every `<img>`, video, iframe, or slider tag **must** declare `width`, `height`, or a Tailwind class such as `aspect-[16/9]` or `aspect-square`.
2. **Skeleton Matching**:
   The skeleton loader must have dimensions and padding **100% identical** to the card it will replace. The card must not jump when data finishes loading from the API.
3. **No Late Banner Injections**:
   Do not inject an announcement banner above the header that pushes all content down after loading completes. If a banner exists, reserve its height from the start.

---

## 3. SEO Architecture & Modern Browser Standards

### A. HTML5 Semantic Hierarchy
- **Exactly One `<h1>`**: Every page may have only one `<h1>` defining the primary topic.
- **Sequential Hierarchy**: `<h1>` $\to$ `<h2>` $\to$ `<h3>`. Do not jump from `<h1>` straight to `<h4>`.
- **Pure Semantic Elements**: Use `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, and `<footer>`, not just a sea of `<div>`s.

### B. Complete Meta & Social Graph
Every page must inject dynamic metadata:
```html
<title>E-Commerce & Online Course Solution | Brand</title>
<meta name="description" content="Unified platform for monetizing digital products, studio-grade visual landing pages, and an automated customer hub." />
<link rel="canonical" href="https://domain.com/page" />

<!-- OpenGraph (Facebook / WhatsApp / LinkedIn) -->
<meta property="og:type" content="website" />
<meta property="og:title" content="E-Commerce & Online Course Solution" />
<meta property="og:description" content="Unified platform for monetizing digital products and online courses." />
<meta property="og:image" content="https://domain.com/og-banner.jpg" />
<meta property="og:url" content="https://domain.com/page" />

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="E-Commerce & Online Course Solution" />
<meta name="twitter:image" content="https://domain.com/og-banner.jpg" />
```

### C. Structured Data JSON-LD (Schema.org)
Include rich schema to help Googlebot index the data:
- `Product` (with price, availability, rating).
- `Course` (with learning modules and materials).
- `Organization` & `BreadcrumbList`.
- `FAQPage` on question-and-answer sections.

---

## 4. Lightweight Stack & Resource Efficiency (Frugal CPU & RAM)

### A. Bun Runtime & Zero Dependency Bloat
- Use **Bun** because of its small RAM footprint and fast startup: measured at 9–17 ms for JSON endpoints, 29–82 ms once Postgres is involved (see [Tech Stack & Tooling](./stack-tooling.md) §8.B.2–B.3). Do not promise numbers below that without measuring.
- **Forbidden to Import Giant Libraries**:
  - ❌ Do not use `moment.js` (65KB) $\to$ ✅ Use native `Intl.DateTimeFormat` or lightweight Day.js if you need a helper.
  - ❌ Do not use `lodash` (70KB) $\to$ ✅ Use native JavaScript ES2024 (`structuredClone`, `Array.prototype.findLast`, `Object.groupBy`).
  - ❌ Do not use a 2MB giant icon library $\to$ ✅ Use the self-contained SVG component [`<AppIcon>`](../assets/AppIcon.vue).

---

### B. Zero Client Memory Leaks (Lifecycle Cleanup)
Memory leaks make the browser slow and crash during long-term use.

**Absolute Rule in Vue 3**:
Every global event listener, timer, or observer attached during `onMounted()` **MUST** be cleaned up during `onBeforeUnmount()`:

```vue
<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue';

let resizeTimer: NodeJS.Timeout | null = null;
const handleResize = () => { /* ... */ };

onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onBeforeUnmount(() => {
  // REQUIRED: Clean up every listener and timer so RAM does not leak!
  window.removeEventListener('resize', handleResize);
  if (resizeTimer) clearTimeout(resizeTimer);
});
</script>
```

---

### C. Asset Pipeline: Modern Formats & Lazy Loading
1. **Image Formats**:
   - Always use **WebP** or **AVIF** (30–50% better compression than JPG/PNG).
   - Every *below-the-fold* image must use `loading="lazy"` and `decoding="async"`.
2. **CSS Compilation & Chunking**:
   - CSS must be split: critical CSS loads instantly, the rest is chunked.
   - i18n dictionaries are split: `id-core.json` (~26KB) loads synchronously, the admin dictionary loads dynamically when its route is opened.

---

### D. Hardware-Accelerated Animations (Anti-CPU Throttle)
- CSS transition animations **may only** change GPU-accelerated properties:
  - ✅ `transform: translate3d(x, y, z)` / `scale()`
  - ✅ `opacity`
- ❌ **FORBIDDEN TO ANIMATE**: `width`, `height`, `top`, `left`, `margin`, `padding`. Changing these properties forces the browser to recompute reflow/layout on every frame (60fps), spiking CPU to 100% and quickly draining the user's battery.

---

## 5. Client Data Flow: Waterfall, Lazy Loading & Re-render

The Lighthouse budget cannot be met if request order and rendering are wasteful. Implementation rules live in [Frontend Architecture](./frontend-architecture.md) §8; measurable targets are here.

1. **No request waterfall**: independent data loads in parallel, not chained `await`s. A single user request should ideally take 0–2 data round-trips before the main content renders.
2. **Lazy by route/interaction**: heavy modules (charts, editors, PDF, admin) stay out of the initial bundle; public initial JS ≤ 100 KB gzip.
3. **Prefetch on intent**: hover/focus/viewport for the next navigation; abort requests that are no longer relevant so they do not compete for bandwidth.
4. **Render budget**: long lists use pagination/virtualization; stable `key`s; avoid new objects/arrays in templates and unnecessary `watch(..., { deep: true })`.
5. **Measure, don't claim**: Lighthouse/Performance panel for LCP, INP, and long tasks; request count and chunk size from the network tab—not a feeling that "it's already fast".
6. **Never sacrifice LCP**: do not lazy-load the hero, critical fonts, or above-the-fold data; skeletons must occupy the final dimensions.

Quick checklist:

- [ ] No `await` chains for data that does not depend on each other.
- [ ] Heavy routes are split into chunks; anti-CLS fallback.
- [ ] Stale requests are aborted when the filter/search changes.
- [ ] Public initial JS ≤ 100 KB gzip and LCP < 1.2s on mid-range devices.
- [ ] No full-list re-render when a single row changes.

---

## 6. Main-Thread Batching, Media Gates & Honest Metrics

- **Main-Thread Batching (`rAF` + `scheduler.yield()`):** When mutating or rendering many DOM nodes at once, chunk work in small batches (e.g., 20 items) inside `requestAnimationFrame` and yield (`if (globalThis.scheduler?.yield) await scheduler.yield()`) so INP stays `< 100ms`.
- **Media & Render-Blocking Gates:**
  - Every `<img>`, `<video>`, and `<iframe>` must declare `width` and `height` (or `aspect-ratio`), and late-loading embeds/banners must reserve space to keep `CLS = 0`.
  - The hero `<img>` must be present in initial HTML with `fetchpriority="high"` and **never** `loading="lazy"`.
  - No render-blocking third-party scripts in `<head>`; use `defer`/`async` or load on interaction.
- **Never Report Unmeasured Scores:** Do not claim Lighthouse 100 or Web Vitals numbers without running an actual measurement; if not measured, state `"not measured"`.
