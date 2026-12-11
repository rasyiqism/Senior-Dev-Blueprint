# Seed-First Data Law

**Demo data may live in only one place: seed scripts.** Not in components, not in controllers, not as a fallback when the API is empty, not as inline fixtures, not in sample pages.

This rule applies to all projects and all signature styles. It complements [Architecture & Patterns](./architecture-patterns.md) §5A and [Testing Strategy](./testing-strategy.md).

---

## 1. What Is Forbidden

### A. Demo arrays inside components

```vue
<!-- ❌ FORBIDDEN -->
<script setup lang="ts">
const products = [
  { id: '1', name: 'Product A', price: 100000 },
  { id: '2', name: 'Product B', price: 200000 },
]
</script>
```

### B. Demo fallback when data is empty

```ts
// ❌ FORBIDDEN: hides the empty state with fake data
const items = await fetchProducts()
const rows = items.length ? items : DEMO_PRODUCTS
```

An empty state is a real state that must be designed. Do not fool users (or yourself) with fake data.

### C. API/controller returns hardcoded data

```ts
// ❌ FORBIDDEN: "temporary" endpoint that leaks into production
app.get('/api/products', () => [
  { id: '1', name: 'Product A', price: 100000 },
])
```

### D. Fake stats, testimonials, logos, and ratings in UI

```html
<!-- ❌ FORBIDDEN -->
<p>Trusted by 10,000+ users</p>
<blockquote>"Best app ever!" — Budi, CEO</blockquote>
```

Social proof numbers and testimonials must come from real data, or not be shown at all.

### E. Inline fixtures in tests as a database substitute

```ts
// ❌ FORBIDDEN for integration/E2E
const tenant = { id: 't1', name: 'Store A' }
```

Integration/E2E tests must use a **factory + test DB** (see [Testing Strategy](./testing-strategy.md)), not object literals that never touch the schema.

### F. Hidden demo mode in production code

```ts
// ❌ FORBIDDEN
if (import.meta.env.DEV) return MOCK_DATA
```

If you need sample data, run a seed. Do not put a demo branch in the production path.

---

## 2. Why

- **Empty state never tested** → production bug when data is truly empty.
- **Fake data leaks to production** → users see "Product A" or invented numbers.
- **Schema drift** → mocks don't follow columns, constraints, and tenant rules.
- **Tests are not representative** → pass with mocks, fail with real SQL.
- **Security & i18n not tested** → mocks have no `tenantId`, currency, timezone, or translations.
- **Hard to clean up** → demo data spreads across dozens of files.

---

## 3. Single Source: Seed Scripts

Standard location: `src/server/db/seed.ts` (or `src/server/core/db/seed.ts`). Split by domain, not one giant file.

```text
src/server/db/
├── schema.ts
├── seed.ts              # orchestrator: select domain + environment guard
└── seeds/
    ├── users.ts
    ├── tenants.ts
    ├── products.ts
    └── reference.ts     # role, plan, province, tax (may run in prod)
```

A seed must have 6 properties:

| Property | Meaning |
| :--- | :--- |
| **Deterministic** | Fixed IDs, times, and values; running twice produces the same data. |
| **Idempotent** | Safe to rerun; uses upsert, not blind insert. |
| **Environment-isolated** | Rejects production except reference seed with explicit permission. |
| **Transactional** | One transaction; fails midway = no half-written data. |
| **Network-free** | Does not call external APIs during seeding. |
| **Versioned** | Has `SEED_VERSION`; demo data changes are recorded. |

---

## 4. Determinism

```ts
// ✅ fixed time, not Date.now()
export const SEED_NOW = new Date('2026-01-01T00:00:00+07:00')

// ✅ fixed, readable IDs, not random UUIDs
const OWNER_ID = 'usr_seed_owner'
const PRODUCT_ID = 'prd_seed_kopi_susu'
```

Rules:
- No `Date.now()`, no argument-less `new Date()`, no `Math.random()`, and no `crypto.randomUUID()` in demo data.
- If using faker, set a **fixed seed** and pin the library version; output must be stable across machines.
- Money uses minor integer units (full IDR rupiah) and fixed values.
- Time uses an explicit offset (`+07:00`), not machine timezone.
- Insert order is deterministic so snapshots/logs are stable.

---

## 5. Idempotency

Use **upsert based on a natural key or fixed ID**.

```ts
await tx.insert(users).values({
  id: OWNER_ID,
  email: 'owner@seed.local',
  name: 'Seed Owner',
  role: 'admin',
  createdAt: SEED_NOW,
}).onConflictDoUpdate({
  target: users.email,
  set: { name: 'Seed Owner', role: 'admin' },
})
```

Do not hard-delete the whole table at the start of seed (dangerous and breaks audit). The exception is an isolated local DB that is explicitly reset.

---

## 6. Environment Gate

```ts
const isProd = process.env.NODE_ENV === 'production'
const allowProd = process.env.ALLOW_PROD_SEED === '1'
const kind = process.env.SEED_KIND ?? 'demo' // 'demo' | 'reference'

if (isProd && kind === 'demo') {
  throw new Error('Demo seed is forbidden in production. Use SEED_KIND=reference.')
}
if (isProd && !allowProd) {
  throw new Error('Production seed requires ALLOW_PROD_SEED=1 (explicit).')
}
```

**Reference seed** (roles, plans, provinces, tax categories) may run in production because it is part of the system, not demo. **Demo seed** (fake store, fake products, fake transactions) is forbidden in production.

---

## 7. Transactions & Relations

A seed fills a **full story** (coherent tenant), not disconnected rows.

```ts
await db.transaction(async (tx) => {
  await seedReference(tx)     // roles/plans
  const tenant = await seedTenant(tx, { ownerId: OWNER_ID })
  const products = await seedProducts(tx, { tenantId: tenant.id })
  await seedOrder(tx, { tenantId: tenant.id, productId: products[0].id })
})
```

Rules:
- Insert parents before children.
- All relations are valid (remember: no FK in DB, so seed is responsible for integrity).
- Set tenant/status/state so UI covers: active, empty, pending, paid, expired.
- One deterministic asset path (or local SVG) — not a random external URL.

---

## 8. UI & API: Handle Empty State, Don't Fill Fake Data

```vue
<script setup lang="ts">
const { data: products, pending, error, refresh } = await useProducts()
</script>

<template>
  <ProductSkeleton v-if="pending" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <EmptyState
    v-else-if="products.length === 0"
    title="No products yet"
    body="Add your first product to start selling."
    action-label="Add product"
    @action="openCreate()"
  />
  <ProductList v-else :items="products" />
</template>
```

Empty state is not "blank". It must explain the condition and give the next action.

---

## 9. Tests: Factories, Not Inline Literals

Use a factory that writes to the test DB. Factories may use fixed sequence/defaults, but still go through the real schema.

```ts
// src/__tests__/factories/product.factory.ts
export async function makeProduct(db: Db, over: Partial<NewProduct> = {}) {
  const [row] = await db.insert(products).values({
    id: over.id ?? `prd_test_${seq('product')}`,
    tenantId: over.tenantId ?? TEST_TENANT_ID,
    name: over.name ?? 'Test Product',
    price: over.price ?? 50000,
    createdAt: SEED_NOW,
    ...over,
  }).returning()
  return row
}
```

The difference: **seed** = initial/dev data, run manually/CI. **Factory** = per-test data, isolated, cleaned up/rolled back.

---

## 10. Commands & Workflow

```bash
bun run db:seed            # demo seed (local/sandbox)
bun run db:seed:reference  # reference seed (safe/idempotent)
bun run db:reset           # reset local DB + migrate + seed (NEVER production)
```

Checklist before commit:
- [ ] No demo arrays in `src/client` or `src/server/routes|services|controllers`.
- [ ] No `DEMO_*`/`MOCK_*`/`DUMMY_*` constants outside `src/server/db/seeds/`.
- [ ] No fake fallback when empty.
- [ ] New seed data added in `src/server/db/seeds/` (deterministic + upsert).
- [ ] UI has empty/skeleton/error states.
- [ ] Integration/E2E tests use factory, not inline literal for business entities.

---

## 11. AI Agent Instructions

When asked to "add sample data so the page is not empty":

1. **Refuse to hardcode** in component/route.
2. Add/update a seed file in `src/server/db/seeds/<domain>.ts`.
3. Register it in the seed orchestrator.
4. Ensure the UI has a proper empty state.
5. Run `bun run db:seed` and verify the UI reads from the real API/DB.
6. Report: "Data added via seed, not hardcoded."

If the user explicitly asks for a quick prototype without DB, say clearly that it is temporary, mark `TODO(seed):` and do not leave it as the final pattern.
