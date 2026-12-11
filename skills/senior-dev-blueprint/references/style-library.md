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

| ID | Style | Feel | Suited for | Token | Document | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SIG-01** | **Warm Amber Editorial** | Warm, editorial, honest, local, trustworthy | Commerce/SaaS platforms, creator economy, storefront builders, fintech-adjacent dashboards | [`design-system-warm-amber.css`](../assets/design-system-warm-amber.css) | [`signature-taste-warm-amber.md`](./signature-taste-warm-amber.md) | **Active (personal/detailed)** |
| SIG-02 | *Reserved* | — | — | — | Add via [template](./style-template.md) | Empty |
| SIG-03 | *Reserved* | — | — | — | Add via [template](./style-template.md) | Empty |

> **Need a quick pick without writing a full spec?** Use the [Style Catalog (100 combinative, reference-only)](./style-catalog.md). The catalog is a menu of visual directions; not a personal style as detailed as `SIG-01`. If a catalog option is used seriously/repeatedly, promote it to `SIG-xx` with its own template + tokens.

ID rules:
- Format `SIG-XX`, two digits, ascending and never reused.
- A retired style is marked `Deprecated`, not deleted, so old projects still have a reference.
- File names follow the slug: `signature-taste-<slug>.md` and `design-system-<slug>.css`.

---

## 3. Required Anatomy of a Style

Every style document must have the following sections, in this order:

1. **Metadata** — ID, name, version, source, status, token file.
2. **When to use / Not for** — honest usage boundaries.
3. **Signature laws** — 8–12 laws that must not be violated.
4. **Palette & tokens** — brand, neutral, semantic, supporting pastels, shadow.
5. **Typography** — face, scale, weight, mono rules.
6. **Layout skeleton** — public page and app workspace, rail/container, chrome. Must comply with the [Open Layout Law](./open-layout-mobile-first.md): full-edge on mobile, hairline as the default separator, no card islands.
7. **Hero recipe** — layers, composition, entrance, anti-patterns.
8. **Section recipes** — 3–6 repeatable section patterns.
9. **Component recipes** — buttons, inputs, cards, badges, nav, icons.
10. **Motion budget** — duration, easing, loop, reduced motion.
11. **Responsive rules** — 390 / 768 / 1024 / 1440, touch targets.
12. **Performance habits** — fonts, LCP, lazy mount, CLS.
13. **Do / Don't** — a short, firm list.
14. **Adoption checklist** — yes/no questions before a page is considered done.
15. **Source notes** — where the style was extracted from and what was deliberately sharpened.

Without these sections, a "style" is just a set of colors that is easy to fake.

---

## 4. How to Add a New Style

1. **Take the next ID** from the registry (`SIG-02`, `SIG-03`, etc.).
2. **Copy** [`style-template.md`](./style-template.md) to `references/signature-taste-<slug>.md`.
3. **Extract from a real source** — code, screenshots, or a product that actually exists. Write the pattern, do not copy the assets.
4. **Create CSS tokens** in `assets/design-system-<slug>.css`, with a unique class prefix (`wa-` for Warm Amber). Do not globally override foundation tokens without scope.
5. **Fill in the registry** in this document: ID, feel, fit, token, document, status.
6. **Link from `SKILL.md`** in Quick Navigation and Pillar II.
7. **Add evals** in `evals/evals.json` that test style selection and its core laws.
8. **Run the validator**:
   ```bash
   bun scripts/validate-skill.ts
   ```
9. **Record alignment** — if the source uses a pattern that violates the skill's laws (e.g., violet, large radius, emoji), write the replacement in Source Notes.

---

## 5. Boundary Between Style and Brand

| Layer | Example | May the client change it? |
| :--- | :--- | :--- |
| **Skill foundation** | Accessibility, anti-slop, spacing grid, concentric radius, mono typography for data | No |
| **Signature style** | Hero composition, section rhythm, card shape, motion, supporting palette | Only through the style's official tokens |
| **Client brand** | Logo, primary color, product photos, trade name | Yes, as long as contrast and hierarchy hold |

If the client brand clashes with the style, change the **accent**, do not tear down the layout and motion. Example: `SIG-01` with a green brand still uses the hairline rail, type-led hero, and 8px radius; only the amber is replaced with the brand green.

---

## 6. Existing Styles

### SIG-01 — Warm Amber Editorial (SitusBisnis)

- **Feel:** warm, editorial, honest, local, trustworthy.
- **Core:** slate for structure, amber for life; hairline rail; 8px radius; type-led hero; mono numbers; 1–2px motion.
- **Suited for:** commerce/SaaS platforms, creator economy, storefront builders, fintech-adjacent dashboards, products that want to feel "made for the Indonesian market".
- **Not for:** dark luxury brands, neon gaming products, experimental art portfolios, or briefs that explicitly ask for another visual direction.
- **Document:** [`signature-taste-warm-amber.md`](./signature-taste-warm-amber.md)
- **Token:** [`design-system-warm-amber.css`](../assets/design-system-warm-amber.css)

Subsequent styles are simply added as `SIG-02` and onward. Do not modify `SIG-01` to accommodate a new style.
