# Codebase Structure & Modularity Law

Two failures happen most often:

1. **God file** — one 800-line component holding template, state, validation, fetch, and number formatting. Everything is "cleaned up later", never.
2. **Messy folders** — `utils.ts` holding 30 unrelated functions, types redefined in 5 files, duplicate components under different names.

The law: **write code in its final shape from the start.** Modularity is not a refactor phase after the feature works. It is part of how the feature is written.

This document complements [Architecture & Patterns](./architecture-patterns.md) §5, [Testing Strategy](./testing-strategy.md), and [UI Consistency & Memory Law](./ui-consistency-memory.md).

---

## 1. Core Laws

1. **Plan the file map before typing.** No code is born in the wrong file and moved later.
2. **One file, one role.** A route is not a service, a service is not a repository, a component is not a page.
3. **Size limits are a contract, not a suggestion.** Over the limit = split now, in the same change.
4. **Dependencies flow one way.** Types → core → service → route → client. Never back.
5. **DRY for knowledge, not coincidence.** The same business rule in two places must be extracted; shape similarity waits until the third use.
6. **Explicit imports, no barrels.** Every import names its source file.
7. **Types from one source.** Validation schema → derived type (`z.infer`), not a rewritten interface.
8. **No `any`, `@ts-ignore`, or `as` to hide structural problems.**
9. **Automated verification.** `bun run structure:check` must be green before a task is considered done.

---

## 2. File Map Before Typing (MANDATORY)

Before writing a feature, build this table in `docs/progress.md` or the PR description:

| File | Role | Contents |
| :--- | :--- | :--- |
| `src/shared/validation/order.ts` | schema | Zod schema + derived type |
| `src/server/modules/orders/schema.ts` | table | Drizzle definition |
| `src/server/modules/orders/repository.ts` | data | Pure queries, tenant-scoped |
| `src/server/modules/orders/service.ts` | business | Transactions, rules, authorization |
| `src/server/modules/orders/routes.ts` | HTTP | Input validation, call service, map errors |
| `src/client/composables/useOrders.ts` | state | Fetch, cache, error, loading |
| `src/client/components/orders/OrderCard.vue` | presentation | Props + emit, no fetch |
| `src/client/components/orders/OrderForm.vue` | presentation | Form + client validation |
| `src/client/views/OrderListView.vue` | page | Compose components + composable |
| `src/__tests__/unit/orders/service.test.ts` | test | Business rules |

If this table has a file with a dual role, split it before writing. If a file's role is unclear, the design is not finished.

---

## 3. Size Limits

| File type | Maximum | Note |
| :--- | ---: | :--- |
| `.vue` component | **250** | Template + script + style |
| `.vue` page/view | **300** | Composition only, no logic |
| Composable | **200** | One state domain |
| Route handler | **150** | Validation + call service |
| Server module file | **300** | service/repository/schema each |
| Core / shared | **300 / 200** | No domain dependencies |
| Util | **200** | One category (currency, date, string) |
| Default | **400** | Other than the categories above |
| Test | free | Not counted |

These numbers live in `structure.config.json` and are enforced by `structure:check`.

Function limits (review law, not automated):

- Functions ≤ **40 lines**; beyond that there are almost always two responsibilities.
- Parameters ≤ **3**; more than that, use a named object.
- Nesting ≤ **3 levels**; use early returns.
- No boolean flag parameters (`render(true)` → `render({ compact: true })`).
- Public function exports have explicit return types.
- No magic numbers/strings; make them named constants.

---

## 4. Folder Blueprint

Feature-first, not type-first. One domain owns all its layers.

```text
src/
├── client/
│   ├── components/
│   │   ├── common/            # AppButton, AppInput, AppBadge, AppIcon
│   │   └── <domain>/          # OrderCard, OrderForm, OrderStatusBadge
│   ├── composables/           # useOrders, useCheckout, useToast
│   ├── views/                 # OrderListView, OrderDetailView
│   ├── utils/                 # currency.ts, date.ts, string.ts (per category)
│   ├── types/                 # UI-specific types (props, view models)
│   └── styles/                # tokens & styles
│
├── server/
│   ├── modules/
│   │   └── orders/
│   │       ├── routes.ts      # HTTP: validation, status codes, call service
│   │       ├── service.ts     # business rules, transactions, authorization
│   │       ├── repository.ts  # DB queries, tenant-scoped
│   │       ├── schema.ts      # Drizzle tables
│   │       └── types.ts       # internal domain types
│   ├── core/                  # config, db, cache, http, auth, cross-domain utils
│   └── db/                    # seed, migrations, aggregate schema
│
├── shared/                    # used by client & server — no secrets
│   ├── types/                 # DTO, view model contract
│   ├── validation/            # Zod schema + derived types
│   └── constants/             # enums, status codes, limits
│
└── __tests__/
    ├── unit/                  # mirrors src/ structure
    ├── integration/           # real DB + rollback
    └── e2e/                   # full flows
```

Folder rules:

- **Do not** create a global `src/utils/` as a dumping ground. Utils live in the domain or `core/utils/` when truly cross-domain.
- **Do not** create a new folder for one file whose domain is unclear; put it in the nearest domain, move it once clear.
- `shared/` must not import `client/` or `server/`.
- `server/` must not import `client/`.
- Modules must not import another module's internals; only its public files.

---

## 5. Role of Each Layer

| Layer | Allowed | Not allowed |
| :--- | :--- | :--- |
| `routes.ts` | Parse/validate input, call service, map errors → HTTP | DB queries, business rules, UI formatting |
| `service.ts` | Business rules, transactions, authorization, call repository | Know `Request`/`Response`, raw SQL |
| `repository.ts` | Drizzle queries, tenant filter, pagination | Business rules, throw HTTP errors |
| `schema.ts` | Table definitions, indexes, constraints | Logic, queries |
| `types.ts` | Domain types | Implementation |
| `composable` | State, fetch, cache, error/loading | Markup, global `document` access |
| `component` | Props, emit, presentation, accessibility | Direct fetch, business rules |
| `view` | Compose components + composable, page layout | DB queries, business logic |
| `util` | Pure functions, one category | State, I/O, domain dependencies |

Example of a correct split:

```ts
// routes.ts
import { createOrderSchema } from '@/shared/validation/order'
import { createOrder } from './service'

export async function handleCreateOrder(ctx: Context) {
  const input = createOrderSchema.parse(await ctx.req.json())
  const order = await createOrder(ctx.get('auth'), input)
  return ctx.json(order, 201)
}
```

```ts
// service.ts
import { db } from '@/server/core/db'
import { orders } from './schema'
import { insertOrder } from './repository'

export async function createOrder(auth: AuthContext, input: CreateOrderInput) {
  const tenantId = auth.tenantId // from session, not input
  return db.transaction(async (tx) => insertOrder(tx, { ...input, tenantId }))
}
```

```ts
// repository.ts
import { and, eq } from 'drizzle-orm'
import { orders } from './schema'

export async function insertOrder(tx: Tx, data: NewOrder) {
  const [row] = await tx.insert(orders).values(data).returning()
  return row
}

export async function findOrder(tx: Tx, tenantId: string, id: string) {
  return tx.query.orders.findFirst({ where: and(eq(orders.tenantId, tenantId), eq(orders.id, id)) })
}
```

---

## 6. Correct DRY

DRY is not "everything similar must be merged". DRY is **one source for one piece of knowledge**.

| Situation | Action |
| :--- | :--- |
| Same business rule in 2 places (tax, discount, shipping) | **Extract now** into a pure function + test |
| Same format (rupiah, date, phone number) | **Extract now** into a per-category util |
| Same type rewritten on client & server | **One schema**, derive types (`z.infer`) |
| Same constant (status, limit, error code) | One constant in `shared/constants` |
| Two similar components with different roles | Variant/props, not copy-paste |
| Two functions that happen to look alike | Wait for the **third** use (rule of three) |
| Speculative abstraction "to be flexible" | **Don't** (YAGNI) |

What is forbidden:

```ts
// ❌ two implementations of the same rule
const totalA = subtotal + subtotal * 0.11
const totalB = subtotal * 1.11
```

```ts
// ✅ one source
export const PPN_RATE = 0.11
export const applyTax = (amount: number) => amount * (1 + PPN_RATE)
```

Signs of duplication worth suspecting:

- Same function name in two files (reported by `structure:check`).
- Long identical `if` block in two routes.
- Two Zod schemas for the same entity.
- Two ways to format money/date.
- Two definitions of order status.

---

## 7. Components & Composables

- **Presentational components** receive props, emit events, do not fetch. If data is needed, a composable is injected from the view.
- **Composables** handle state, fetch, cache, error, loading, and release resources in `onBeforeUnmount`.
- **Views** compose. If a view > 300 lines, there is almost certainly a section that must become a component.
- **One component, one role.** `OrderCard` is not also `OrderForm`.
- **Variants, not clones.** A delete button = `AppButton variant="danger"`, not `DeleteButton`.
- Every new component/page **must** be registered in `docs/ui-manifest.json` (see [UI Consistency & Memory Law](./ui-consistency-memory.md)).

```vue
<!-- ❌ component fetches its own data + formatting + business rules -->
<script setup lang="ts">
const orders = await fetch('/api/orders').then((r) => r.json())
const total = orders.reduce((sum, o) => sum + o.total * 1.11, 0)
</script>
```

```vue
<!-- ✅ pure presentation -->
<script setup lang="ts">
defineProps<{ orders: OrderView[]; total: number }>()
defineEmits<{ select: [id: string] }>()
</script>
```

---

## 8. Imports & Exports

- **No barrel files.** An `index.ts` that only re-exports is forbidden; `structure:check` fails it.
- **Explicit imports** to the source file, not the folder.
- **Minimal exports.** Internal helpers are not exported.
- **No cycles.** If A needs B and B needs A, move the shared contract to `types.ts` or `shared/`.
- **Consistent alias** (`@/` → `src/`) and no mixing of import styles.

```ts
// ❌
import { formatRupiah } from '@/client/utils'
// ✅
import { formatRupiah } from '@/client/utils/currency'
```

---

## 9. Tests & Structure

- Unit tests mirror the structure: `src/server/modules/orders/service.ts` → `src/__tests__/unit/orders/service.test.ts`.
- Integration/E2E in separate folders, using a test DB and seed/factory ([Testing Strategy](./testing-strategy.md)).
- Tests are not counted in the line budget.
- Every new pure function (util, calculation) must have a test in the same change.
- A bug fix must ship with a regression test.

---

## 10. One-Pass Order

When building a feature, follow this order without skipping:

1. **Contract** — validation schema + types in `shared/` or `types.ts`.
2. **DB schema** — `schema.ts` + indexes.
3. **Repository** — pure queries + tenant filter.
4. **Service** — business rules + transactions + authorization.
5. **Route** — input validation + error mapping.
6. **Composable** — state/fetch/error/loading.
7. **Component** — presentation + state matrix + accessibility.
8. **View** — compose.
9. **Test** — unit for rules, integration for critical flows.
10. **Verification** — `structure:check`, `ui:check`, `env:check`, `typecheck`, `test`, `build`.

Do not write everything in one file "to go fast", then promise to split it later. A postponed refactor = debt you never pay.

---

## 11. Automated Enforcement

`structure.config.json` defines limits and rules. `structure:check` verifies:

| Check | Level |
| :--- | :--- |
| File exceeds line budget | Error |
| Barrel file | Error |
| Circular dependency | Error |
| Client imports server, server imports client, shared imports either | Error |
| Deep import into another module's internals | Error |
| Too many exports per file | Warning |
| "Junk drawer" util (> 8 exports) | Warning |
| Same function name across files (duplication candidate) | Warning |

```bash
bun run structure:check            # mandatory gate
bun run structure:check --strict   # warnings also fail (strict CI)
bun run structure:check --json     # summary for agents
```

CI runs `structure:check` after typecheck and before build.

---

## 12. Migrating a Legacy Codebase

For directory trees of other stacks (React/Next.js, SvelteKit, Go, Python/FastAPI, Rust/Axum) and the full Project/Directory Structure Catalog, see [`architecture-styles.md`](./architecture-styles.md) §3.

Do not big-bang. Do it incrementally without adding new debt:

1. **Inventory** files > budget; record them in `docs/progress.md`.
2. **Establish the canonical file** per role; mark duplicates.
3. **Strangler**: create the new module, switch usage over bit by bit.
4. **Ratchet**: every PR lowers or holds the violation count, never adds.
5. **Delete** old files once nothing uses them.
6. Once clean, enable `--strict` in CI.

Rule: touching an old file for a new feature = you must split it if it exceeds budget.

---

## 13. Anti-Patterns

| Anti-pattern | Consequence | Replace with |
| :--- | :--- | :--- |
| God component | Hard to test, merge conflicts | Small components + composables |
| `utils.ts` with 30 functions | Can't find anything, duplication | Per-category utils |
| Rewritten types | Client/server drift | Schema + `z.infer` |
| Route contains DB queries | Untestable, tenant leak | Repository |
| Service knows `Request` | Tied to framework | Pure service |
| `index.ts` barrel | Cycles, broken tree-shaking | Explicit imports |
| Duplicated tax rules | Different numbers across pages | One pure function |
| Speculative abstraction | Complexity with no benefit | YAGNI |
| Empty `catch {}` | Silent bugs | Handle or rethrow |
| `any` / `@ts-ignore` | Bugs escape compile | Correct types |

---

## 14. Definition of Done Checklist

- [ ] File map created before writing code.
- [ ] Every file has one clear role.
- [ ] No file exceeds budget; `structure:check` green.
- [ ] No barrels, cycles, or deep imports into internals.
- [ ] Dependencies flow one way (client → shared, server → shared, not the reverse).
- [ ] Types come from the schema (no duplicate interfaces).
- [ ] No "junk drawer" utils; per-category utils + tests.
- [ ] Presentational components do not fetch; logic lives in composables.
- [ ] Unit tests added for new rules; regression test for bug fixes.
- [ ] New components/pages recorded in `docs/ui-manifest.json`.
- [ ] `typecheck`, `test`, `build`, `structure:check`, `env:check`, `ui:check` pass.
