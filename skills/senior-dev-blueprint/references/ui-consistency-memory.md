# UI Consistency & Memory Law

The problem is not taste, it is **memory**. An AI agent starts a session without remembering what has already been built, then creates `ButtonPrimary`, `PrimaryButton`, and `Btn` all at once; 8px radius on one page and 16px on another; `gap-3` then `gap-[13px]`.

There is one solution: **the UI manifest is the project's memory.** Before building UI, read it. After building, write to it. Without that, consistency is just hope.

This document binds all styles, including `SIG-01`. It complements [Open Layout Law](./open-layout-mobile-first.md), [Design System](./design-system.md), and [Style Library](./style-library.md).

---

## 1. Core Laws

1. **Read the manifest before touching UI.** If a component already exists, use or extend it—do not create a new one.
2. **Write the manifest in the same commit** as the new component/page. A stale manifest is a lying memory.
3. **Tokens first, components second, pages last.** Do not hardcode color/radius/spacing; do not create a new component just because you need one variation.
4. **Variants, not clones.** `AppButton variant="danger"` is better than `DangerButton`, `RedButton`, `ButtonDelete`.
5. **One job, one component.** The name must explain the role, not the color or size.
6. **States must be complete.** Every interactive component defines default, hover, focus-visible, active, disabled, loading (when async), and error (when input).
7. **Consistency can be checked.** Before finishing, run the §8 checklist and `bun run ui:check`.

---

## 2. Manifest Location & Shape

Standard location: **`docs/ui-manifest.json`** (generated automatically by `init-project.sh`). One file, committed, read by humans and agents.

```json
{
  "version": 1,
  "updatedAt": "2026-01-01",
  "design": {
    "style": "SIG-01",
    "styleDoc": "references/signature-taste-warm-amber.md",
    "tokensFile": "src/client/styles/design-system.css",
    "radiusCeiling": 8,
    "container": "1240px"
  },
  "components": [
    {
      "name": "AppButton",
      "file": "src/client/components/common/AppButton.vue",
      "kind": "action",
      "status": "stable",
      "props": ["variant", "size", "loading", "disabled"],
      "variants": ["primary", "accent", "secondary", "ghost", "danger"],
      "states": ["default", "hover", "focus", "active", "disabled", "loading"]
    }
  ],
  "patterns": [],
  "pages": [],
  "decisions": [],
  "deprecated": []
}
```

Required fields:

| Field | Content |
| :--- | :--- |
| `version` | Manifest schema version. |
| `updatedAt` | Last update date (`YYYY-MM-DD`). |
| `design` | Active style, token file, radius ceiling, container. |
| `components[]` | `name`, `file`, `kind`, `status`, `variants`, `states`. |
| `patterns[]` | Repeated layout patterns (hairline list, KPI rail, dark CTA). |
| `pages[]` | `route`, `file`, `style`, `sections`. |
| `decisions[]` | Important UI decisions + rationale. |
| `deprecated[]` | Replaced components, with their replacement. |

Component status: `draft` → `stable` → `deprecated`.

---

## 3. Required Workflow (Session Protocol)

### Before writing UI

1. Read `docs/ui-manifest.json`.
2. Read the active style (`design.style`) and tokens (`design.tokensFile`).
3. Find a matching component: name, role, variant, state.
4. If one exists → **use it or add a variant**.
5. If none exists → check whether it can be composed from existing primitives.
6. Only then create a new component, and **register it**.

### After writing UI

1. Add/update the component entry: file, props, variants, states.
2. Add new pages to `pages` with their sections.
3. Record important decisions in `decisions` (e.g. "KPIs use a hairline rail, not cards").
4. Mark old components `deprecated` + their replacement; never delete silently.
5. Update `updatedAt`.
6. Run `bun run ui:check`.

**UI Definition of Done:** a new component/page without a manifest entry is considered unfinished.

---

## 4. Reuse Before Create

Decision order:

```text
Need new UI?
├─ Exact component exists?          → use it
├─ Component with the same role?    → add variant/prop
├─ Can be composed from primitives? → compose, do not create new primitives
├─ Only differs by color/size?      → variant, not a new component
└─ Truly a new role?                → create + register + explain in decisions
```

Examples:
- Need a delete button → `AppButton variant="danger"`, not `DeleteButton`.
- Need a product card and an article card → one `AppCard` with slots + `variant`, not two duplicate components.
- Need a status badge → `AppBadge tone="success|warning|danger|info"`.

---

## 5. Tokens, Not Random Numbers

Do not in components/pages:

```html
<!-- ❌ -->
<div class="rounded-[13px] p-[18px] text-[#d97706]">
```

Required:

```html
<!-- ✅ -->
<div class="rounded-lg p-4 text-brand">
```

Rules:
- Colors only from semantic tokens (`bg-surface`, `text-secondary`, `border-subtle`, `text-brand`).
- Radius only from the style scale (`rounded-sm|md|lg|xl`); do not invent `rounded-[13px]`.
- Spacing only in multiples of 4/8px; no `p-[18px]`, `gap-[13px]`.
- Shadow only from the scale (`shadow-xs|sm|md|lg`).
- Motion only from the style duration/easing scale.
- Exceptions (e.g. a 60px header height) must become a token, not a wild number repeated everywhere.

---

## 6. Naming Conventions

| Type | Pattern | Example |
| :--- | :--- | :--- |
| Primitive | `App<Role>` | `AppButton`, `AppInput`, `AppBadge` |
| Domain | `<Domain><Role>` | `OrderSummaryCard`, `ProductGallery` |
| Layout | `<Area><Role>` | `DashboardHeader`, `CheckoutSidebar` |
| Page | `<Domain><Page>View` | `OrderListView`, `ProductDetailView` |
| Composable | `use<Thing>` | `useOrderCheckout` |
| Pattern | descriptive kebab-case | `hairline-list`, `kpi-rail` |

Forbidden: names based on color (`RedButton`), number (`Card2`), or version (`ButtonNew`). Use `deprecated` to replace, not to stack names.

---

## 7. State Matrix

Every interactive component must have explicit states:

| State | Required for |
| :--- | :--- |
| default | all |
| hover | pointer devices |
| focus-visible | everything focusable |
| active/pressed | buttons, cells, tabs |
| disabled | actions that may be unavailable |
| loading | async actions (submit button, data load) |
| error | inputs, forms, data panels |
| empty | lists, tables, search |
| selected/current | nav, tabs, filters, options |

A component without states is a half-finished component. Do not rely on color alone; include text/icons.

---

## 8. Consistency Audit

Run before declaring done:

```bash
bun run ui:check                 # validate manifest + files
bun run ui:check --json          # summary for agents
```

Manual audit:

- [ ] New components are in the manifest, or existing ones are reused.
- [ ] No two components share the same role.
- [ ] No hex/arbitrary values in `class`.
- [ ] Radius, spacing, shadow, motion follow the style scale.
- [ ] State matrix is complete; focus-visible is visible; disabled is clear.
- [ ] New pages are recorded with their sections.
- [ ] Replaced old components are marked `deprecated`.
- [ ] `updatedAt` is updated.

Quick heuristics (optional, outside `ui:check`):

```bash
# hex in class attributes
rg -n 'class="[^"]*#[0-9a-fA-F]{3,8}' src/client
# arbitrary radius/spacing/text
rg -n 'class="[^"]*(rounded|p|m|gap|text)-\[' src/client
```

---

## 9. Handling Inconsistent Legacy UI

Do not do a big-bang rewrite. Work incrementally:

1. **Inventory**: add legacy components to the manifest with `draft` status and record their deviations.
2. **Pick a source of truth**: determine the canonical component per role.
3. **Redirect usage** to the canonical component; mark the old one `deprecated` + replacement.
4. **Fix tokens** on touched pages; do not add new deviations.
5. **Delete** only after there is no usage and it is recorded in `deprecated`.

Rule: every PR that touches UI must reduce or maintain the number of deviations—never add to them.

---

## 10. Conflicts Between Rules

Priority order when rules collide:

1. **Accessibility & security** (contrast, 44px targets, no hover-only).
2. **Layout law** ([Open Layout](./open-layout-mobile-first.md): anti-box, full-edge mobile).
3. **Manifest & tokens** (existing components/tokens).
4. **Active style** (SIG-01 or another style).
5. **Page preference** (a page-specific request).

If a page needs a deviation, record it in `decisions` and explain why. A deviation without a record is drift.

---

## 11. Anti-Patterns

- Creating a new component without checking the manifest.
- Copying button/card markup into a page instead of using the component.
- Two names for one role (`PrimaryButton` + `ButtonPrimary`).
- Hardcoding color/radius/spacing to "make it look right".
- Adding `!important` to override styles instead of fixing the variant.
- Deleting a component without marking it `deprecated`.
- Updating the manifest "later" (never).
- New pages without a `pages` entry.
- Treating UI as done just because it looks right in one state.

---

## 12. Checklist

- [ ] `docs/ui-manifest.json` is read before building UI.
- [ ] Existing components are used/extended, not duplicated.
- [ ] New components have a manifest entry (file, props, variants, states).
- [ ] New pages are recorded in `pages` with sections.
- [ ] No hex/arbitrary values in `class`.
- [ ] State matrix is complete and visible.
- [ ] Replaced old components are marked `deprecated`.
- [ ] `updatedAt` is updated; `bun run ui:check` passes.
- [ ] Deviation decisions are recorded in `decisions`.
