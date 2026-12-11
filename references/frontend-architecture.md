# Frontend Architecture: State Ownership, Composable Contract, Error Boundary & Form Patterns

Broken frontends rarely break because of CSS. They break because of four things invisible in a screenshot:

1. **Forked state** — the same data lives in a component `ref`, in a composable, and in the cache; after a mutation, one copy changes and the others go stale.
2. **Composables without a contract** — composables return anything, call `window`, never cancel requests, and can only be used in one place.
3. **Swallowed errors** — an empty `catch {}`, or a promise rejection that turns the screen white with no trace.
4. **Half-finished forms** — validation only on the client, buttons that can be double-clicked, errors that do not stick to the wrong field.

This document defines who owns what state, the shape of the composable contract, the error-catching layer, and form patterns that resist double submits. It complements [Codebase Structure & Modularity Law](./codebase-structure-modularity.md) §7, [Architecture & Patterns](./architecture-patterns.md) §6, [Testing Strategy](./testing-strategy.md), and [UI Consistency & Memory Law](./ui-consistency-memory.md).

---

## 1. Core Laws

1. **One source of truth per piece of data.** Each piece of state has exactly one owner. The only allowed second copy is a `computed`, not a manually synced `ref`.
2. **Keep state as close as possible to its consumer.** Lift it to the parent only when there are two real consumers. Do not make it global because "it might be used later".
3. **Server state ≠ UI state.** Data from the API is handled by the query layer (composable/`useX`); tab selection, temporary filters, and `isOpen` must not ride in the same object.
4. **The URL is state for anything shareable.** Filters, pagination, tabs, and search that survive a reload live in the query string, not in a `ref` that disappears.
5. **Derive, do not duplicate.** `total`, `filteredItems`, `isValid`, `hasChanges` are computed with `computed` from their source.
6. **A composable is an API.** It has a fixed return shape, explicit inputs, and cleanup. If it cannot be tested without mounting the full component, the contract is not done.
7. **Errors must not disappear.** Every `catch` handles, maps, or rethrows. No empty `catch {}`.
8. **The server is the validation judge.** The client only gives fast feedback; the same rules still run on the server.
9. **Forms have a state machine, not scattered booleans.** `idle → submitting → success | error` with a single-submit guard.
10. **All state has an exit path.** Loading, empty, error, unauthorized, and success must each have a view; not just the happy path.

---

## 2. State Ownership Map

Before writing a component, decide which category each piece of state falls into. This table must be filled in the map file ([Codebase Structure & Modularity Law](./codebase-structure-modularity.md) §2) for any feature that has data.

| State type | Example | Owner | Lifetime | Source |
| :--- | :--- | :--- | :--- | :--- |
| **Server state** | order list, product detail, profile | query composable (`useOrders`) | while the component lives + cache | API |
| **URL state** | `?page=2&status=paid&q=budi`, active tab | router / query string | survives reload & share | URL |
| **Form state** | name draft, email, note | form component (local) | until submit/cancel | user input |
| **Ephemeral UI** | `isOpen`, `hoveredId`, `activeIndex` | nearest component | during interaction | interaction |
| **Global app state** | user session, theme, locale, toast | app store | for the whole session | server/bootstrap |
| **Derived** | `total`, `filteredOrders`, `isDirty`, `canSubmit` | `computed` from the owners above | recomputed | derived |

Placement rules:

- Do **not** put server data into a local `ref` then sync it with `watch` — that creates two truths and update-ordering bugs.
- Do **not** make `isOpen` or a hover index global state.
- Do **not** store the user session in `localStorage` if a `__Host-` cookie is already used ([Auth, RBAC & Session](./auth-rbac-session.md)).
- Do **not** store filters in a store if they must be shareable via link; use the URL.
- Global state is only for things that genuinely cross pages and live for the session: identity, theme, locale, toast queue.

### 2.1 One-way data flow

```text
API → composable (server state + cache) → view (select & compose) → component (props in, emit out)
                                              │
                                              └─ URL state (router) ── filter/pagination
```

Components do **not** call `fetch`. Views pass data and handlers. User actions flow up through `emit`, then the view calls the composable, then the composable updates the cache and/or URL.

---

## 3. Server State vs UI State

### 3.1 Rules

- Server state is held by **one** composable per domain. Two components that need the same data use the same composable (with the same cache key), not two parallel `fetch`es.
- After a mutation, choose **one** strategy explicitly: `invalidate` (refetch), `optimistic update` + rollback on failure, or a verified local patch. Never let the UI show stale data.
- Derived data is computed, not stored.
- Loading/error are derived state from the request, not variables manually set to `false` in many places.

```ts
// ❌ two sources of truth: a local copy that must be synced manually
const orders = ref<OrderView[]>([])
const total = ref(0)
watch(orders, (v) => { total.value = v.reduce((s, o) => s + o.amount, 0) })

// ✅ one source, the rest derived
const { data: orders } = useOrders()
const total = computed(() => orders.value.reduce((s, o) => s + o.amount, 0))
```

```ts
// ❌ a server-state copy that goes stale after a mutation
const local = ref(order)
async function rename(name: string) {
  await api.patch(`/orders/${order.id}`, { name })
  local.value.name = name        // cache & list do not change with it
}
```

### 3.2 Mutations & consistency

| Situation | Strategy | Note |
| :--- | :--- | :--- |
| Fast action, small impact (toggle, rename) | optimistic + rollback on failure | Restore the snapshot taken before the mutation |
| Money amounts, stock, order status | **no** optimistic; wait for the server response | Server is authoritative; UI shows `pending` |
| Newly created lists | invalidate after success | Do not guess the shape of the new row |
| Detail just changed | patch from the server response | Response = latest truth |
| Data across users/tabs | refetch on focus return | Explicit stale window |

Every optimistic update must have a **deterministic rollback** and a failure message stating what was cancelled. Optimistic without rollback = fake data on screen.

---

## 4. Composable Contract

A composable is a testable, reusable unit of frontend logic. Its shape is not a matter of taste; it is a contract.

### 4.1 Required shape

```ts
// src/client/composables/useOrders.ts
import { computed, readonly, ref, toValue, watch, onScopeDispose, type MaybeRefOrGetter, type Ref, type ComputedRef } from 'vue'
import { listOrders, type OrderQuery, type OrderView } from '@/client/api/orders'

export interface UseOrders {
  data: Readonly<Ref<OrderView[]>>
  error: Readonly<Ref<string | null>>
  isLoading: Readonly<Ref<boolean>>
  isEmpty: ComputedRef<boolean>
  refresh: () => Promise<void>
}

export function useOrders(query: MaybeRefOrGetter<OrderQuery>): UseOrders {
  const data = ref<OrderView[]>([])
  const error = ref<string | null>(null)
  const isLoading = ref(false)
  let controller: AbortController | null = null

  async function load() {
    controller?.abort()                 // an old request must not overwrite a newer one
    controller = new AbortController()
    isLoading.value = true
    error.value = null
    try {
      data.value = await listOrders(toValue(query), { signal: controller.signal })
    } catch (e) {
      if (isAbortError(e)) return        // an abort is not a failure
      error.value = toUserMessage(e)     // safe message, not a stack trace
    } finally {
      isLoading.value = false
    }
  }

  watch(() => toValue(query), load, { immediate: true })
  onScopeDispose(() => controller?.abort())

  return {
    data: readonly(data) as Readonly<Ref<OrderView[]>>,
    error: readonly(error) as Readonly<Ref<string | null>>,
    isLoading: readonly(isLoading) as Readonly<Ref<boolean>>,
    isEmpty: computed(() => !isLoading.value && data.value.length === 0),
    refresh: load,
  }
}
```

### 4.2 Contract points

| Point | Rule |
| :--- | :--- |
| **Name** | `use<Domain>` — `useOrders`, `useCheckout`, `useOrderForm` |
| **Input** | Explicit: ref/getter/named object. **Never** reads route/global silently |
| **Return** | Named object (`{ data, error, isLoading, refresh }`), **not** a positional tuple |
| **Mutability** | State exits as `readonly`; changes go through provided functions |
| **Error** | Safe message string for the UI + raw error for logs; never throw into the template |
| **Cleanup** | `onScopeDispose` for abort, listeners, intervals, observers, sockets |
| **Environment** | No direct `window`/`document`/`localStorage`; go through a util or adapter |
| **Size** | ≤ 200 lines, one state domain |
| **Test** | Testable with `effectScope`/`mount` without a real network |

### 4.3 Composable, store, or util?

| Need | Choose | Reason |
| :--- | :--- | :--- |
| Server data + loading/error | query composable | Lifecycle follows the scope |
| Form draft + validation | form composable or local component | Does not need to be global |
| Session, theme, locale, toast | store | Cross-page, session lifetime |
| Pure functions (format, calculation) | util | Stateless, easy to test |
| State that must be shared via link | URL state | Bookmarkable & reloadable |

### 4.4 Prohibitions

- ❌ Composables that return an internal `ref` the caller can mutate without rules.
- ❌ Composables that import components or touch markup.
- ❌ Composables that use `useRoute()`/`useToast()` without declaring them as dependencies in the signature or inside a clear scope.
- ❌ Putting business rules (tax, discount, status) in a UI composable — those belong in `shared/` so they match the server.
- ❌ "God" composables that handle orders, checkout, and payment at once.

### 4.5 Component granularity: split by role, not by line count

| Signal | Action |
| :--- | :--- |
| One component has >1 reason to change (data + filter + form + modal) | Split by role: data container, filter panel, form, dialog |
| Props pass through >2 levels only to be forwarded | Lift state to the view, or use `provide/inject`/a composable; do not make prop drilling the architecture |
| The same JSX/template block is used in 3 places with identical behavior | Extract a presentation component; give it a domain name, not `BaseThing` |
| Two similar components but different concepts | Leave them separate; extract only genuinely shared knowledge (Rule of Three) |
| A presentation component starts calling `fetch`, router, or store | Return it to pure presentation; data comes in through props/composable |
| One file exceeds its line budget | Split by responsibility, not by cutting arbitrary blocks |

Rule: **small components are not the goal; cohesion is.** Over-abstraction (a generic wrapper for one use, all-purpose `Base*`, nested slots with no need) is as damaging as an 800-line file.

---

## 5. Error Boundary

An error boundary is the **last** safety net, not a replacement for error handling. The order is: handle at the point of failure → if you cannot, escalate → the boundary shows an honest, recoverable fallback.

### 5.1 Layers

| Layer | Coverage | Fallback | Required? |
| :--- | :--- | :--- | :--- |
| **Root boundary** | the whole app | error screen + reload button | Yes |
| **Route boundary** | one page | message + retry/back button | Yes for risky pages |
| **Feature boundary** | one panel/widget | panel fails, the rest of the page stays alive | For standalone widgets |
| **Form boundary** | long forms | draft preserved + visible error | Recommended |

Rule: **one widget's failure must not kill the page.** Boundaries wrap parts that can fail on their own (charts, editors, payment panels).

### 5.2 Vue 3 implementation

```vue
<!-- src/client/components/common/AppErrorBoundary.vue -->
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'
import { reportError } from '@/client/utils/error-reporter'

const props = defineProps<{ title?: string; compact?: boolean }>()
const emit = defineEmits<{ retry: [] }>()
const failure = ref<Error | null>(null)

onErrorCaptured((error, _instance, info) => {
  failure.value = error
  reportError(error, { boundary: 'AppErrorBoundary', info })  // send to observability
  return false            // stop propagation: already handled here
})

function retry() {
  failure.value = null
  emit('retry')
}
</script>

<template>
  <div v-if="failure" role="alert" class="flex flex-col gap-3 p-6">
    <p class="text-sm font-medium">{{ props.title ?? 'This section failed to load.' }}</p>
    <p class="text-sm text-neutral-600 dark:text-neutral-400">
      Your data is safe. Try reloading this section.
    </p>
    <button type="button" class="self-start text-sm underline" @click="retry">Try again</button>
  </div>
  <slot v-else />
</template>
```

Usage:

```vue
<AppErrorBoundary title="Sales summary failed to load" @retry="refresh">
  <SalesSummary :data="summary" />
</AppErrorBoundary>
```

### 5.3 What `onErrorCaptured` does not catch

`onErrorCaptured` does **not** catch errors in async callbacks (promises that are not `await`ed, `setTimeout`, event handlers that throw after an await). For those:

1. Every `await` inside a handler is wrapped in `try/catch` and turned into visible error state.
2. Requests go through a composable that already has `error` — do not let a rejection leak.
3. Last-resort global handlers: `app.config.errorHandler` and `window.addEventListener('unhandledrejection')` to **report**, not to hide.
4. Failed chunk load (a new deploy while an old tab is open): detect `Failed to fetch dynamically imported module`, show "A new version is available" + a one-click reload button.

```ts
// main.ts — global reporting, not error swallowing
app.config.errorHandler = (error, _instance, info) => {
  reportError(error, { info, scope: 'vue' })
}
window.addEventListener('unhandledrejection', (event) => {
  reportError(event.reason, { scope: 'promise' })
})
```

### 5.4 Fallback rules

- **Honest** fallback: state what failed; do not show fake/placeholder data that looks real.
- **Recoverable** fallback: at least one action (retry, back, reload).
- Fallback **does not leak** stack traces, SQL queries, or internal paths; details go into the log with a `requestId` ([Observability](./observability.md)).
- Fallback respects `role="alert"` and focus so screen readers know a failure occurred.
- ❌ Empty `catch {}`, ❌ `catch { /* ignore */ }`, ❌ silent fallback to demo data ([Seed-First Data Law](./seed-first-law.md)).

---

## 6. Form & Validation Patterns

### 6.1 One schema, two sides

The Zod schema in `shared/validation/` is the contract. Types are inferred, not rewritten. The server re-validates with the same schema.

```ts
// src/shared/validation/order.ts
import { z } from 'zod'

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
  email: z.string().trim().email('Invalid email format'),
  quantity: z.coerce.number().int().min(1, 'Minimum 1').max(99, 'Maximum 99'),
  note: z.string().trim().max(500, 'Note must be at most 500 characters').optional(),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
```

```ts
// src/server/modules/orders/routes.ts — the server stays the judge
const input = createOrderSchema.parse(await c.req.json())
```

Rules:

- Error messages are written once in the schema and used by both client & server.
- Do not double-validate with regex/manual `if`s that can drift from the schema.
- Input transformations (`trim`, `coerce`) belong in the schema, not scattered across handlers.
- Display message text comes from i18n ([Modular i18n](./modular-i18n.md)); the schema uses keys/default messages.

### 6.2 When to validate

| Moment | Behavior |
| :--- | :--- |
| Typing | Do not show errors; you may compute `isValid` for the button |
| Field blur | Validate that field only, show the error |
| Submit | Validate the whole form, focus the first invalid field |
| Server response | Map per-field errors to the same fields; the rest become a banner |
| After success | Reset or redirect; do not leave the button clickable again |

### 6.3 Form state machine

```text
idle ──submit──> submitting ──ok──> success
                    │
                    └──fail──> error (field errors / banner) ──edit──> idle
```

Required:

- `isSubmitting` to disable the button and show progress.
- **Single-submit guard**: check `isSubmitting` at the start of the handler; a `type="submit"` button is disabled while in progress.
- Form values are **preserved** on failure (do not reset; the user must not have to retype).
- `isDirty` to warn when leaving the page with an unsaved draft.
- An idempotency key for risky mutations (see [Architecture & Patterns](./architecture-patterns.md)) so a retry does not duplicate the transaction.

```ts
// src/client/composables/useOrderForm.ts
import { computed, ref } from 'vue'
import { createOrderSchema, type CreateOrderInput } from '@/shared/validation/order'
import { createOrder } from '@/client/api/orders'
import { toFieldErrors } from '@/client/utils/validation'

export function useOrderForm(initial: Partial<CreateOrderInput> = {}) {
  const values = ref<Partial<CreateOrderInput>>({ ...initial })
  const fieldErrors = ref<Record<string, string>>({})
  const banner = ref<string | null>(null)
  const isSubmitting = ref(false)
  const isDirty = ref(false)

  const canSubmit = computed(() => !isSubmitting.value && createOrderSchema.safeParse(values.value).success)

  async function submit(): Promise<boolean> {
    if (isSubmitting.value) return false        // double-click guard
    fieldErrors.value = {}
    banner.value = null

    const parsed = createOrderSchema.safeParse(values.value)
    if (!parsed.success) {
      fieldErrors.value = toFieldErrors(parsed.error)
      return false
    }

    isSubmitting.value = true
    try {
      await createOrder(parsed.data)
      isDirty.value = false
      return true
    } catch (error) {
      const mapped = toFieldErrors(error)
      fieldErrors.value = mapped.fields
      banner.value = mapped.message ?? 'Order failed to save. Try again.'
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  return { values, fieldErrors, banner, isSubmitting, isDirty, canSubmit, submit }
}
```

### 6.4 Field display

```vue
<template>
  <form novalidate @submit.prevent="submit">
    <div v-if="banner" role="alert" class="text-sm text-rose-600">{{ banner }}</div>

    <label for="customer-name" class="text-sm font-medium">Name</label>
    <input
      id="customer-name"
      v-model="values.customerName"
      :aria-invalid="Boolean(fieldErrors.customerName)"
      :aria-describedby="fieldErrors.customerName ? 'customer-name-error' : undefined"
      autocomplete="name"
    />
    <p v-if="fieldErrors.customerName" id="customer-name-error" class="text-sm text-rose-600">
      {{ fieldErrors.customerName }}
    </p>

    <button type="submit" :disabled="!canSubmit">
      {{ isSubmitting ? 'Saving…' : 'Save' }}
    </button>
  </form>
</template>
```

Display rules:

- `label` connected via `for`/`id`; do not rely on placeholder alone.
- Errors use `aria-invalid` + `aria-describedby`, not color alone.
- Errors **next to the offending field**, not only in a toast.
- Fields being submitted are `disabled` or `aria-busy`, but **never** lose their value.
- The submit button shows progress and cannot be double-clicked.
- `autocomplete` and `inputmode` are set so mobile & password managers work.
- Enter submits the form; `Esc` closes dialogs; focus moves to the first invalid field when submit fails.
- ❌ Do not block paste.

### 6.5 Form prohibitions

| Prohibition | Consequence |
| :--- | :--- |
| Validation only on the client | Dirty data enters the DB |
| `alert()` for errors | Inaccessible, not contextual |
| Reset the form on failure | The user retypes everything |
| Button active during submit | Duplicate orders/payments |
| Global error with no field pointer | The user guesses |
| Hiding server errors as "Something went wrong" | Not actionable |
| Different re-validation between client & server | Data passes one side |

---

## 7. Assembling a Page

Writing order that prevents later refactors:

1. **Contract** — Zod schema + inferred types in `shared/validation/`.
2. **Query composable** — `useOrders` with `data/error/isLoading/refresh` + cleanup.
3. **Form composable** (when there is input) — values, per-field errors, `isSubmitting`, guard.
4. **Presentation components** — props in, `emit` out, full state matrix, no `fetch`.
5. **View** — select data from the composable, wire URL state, compose sections, mount boundaries.
6. **Tests** — form composable (validation & double submit), error mapper, boundary fallback; E2E for critical flows.

The minimum state matrix for every data component:

| State | Must show |
| :--- | :--- |
| loading | skeleton matching the aspect ratio (anti-CLS) |
| empty | message + create action |
| error | actionable message + retry |
| unauthorized | redirect to login / permission message |
| success | data |

---

## 8. Client Performance: Waterfall, Lazy Loading, Re-renders

Client performance is not about "using a fast framework" but about request order and the amount of render work actually performed.

### 8.1 Anti request waterfall

```text
❌ mount → fetch user → then fetch orders → then fetch order detail → render
✅ the route mounts all independent queries at once → render once when data is ready
```

- **Parallelize independent work** (`Promise.all` / several composables at once); do not chain sequential `await`s for data that does not depend on each other.
- **Do not fetch in every child component.** One view prepares the data, children receive props; two components with the same data share one composable/cache key.
- **Prefetch on intent** (hover/focus/viewport) for the next page, and cancel the old request when filters change.
- **Server state already in cache should not be refetched** just because a component remounts.
- For genuinely chained data (a detail that depends on an id from the list), show a shell/skeleton for the second step, not a blank screen.

### 8.2 Deliberate lazy loading

- Heavy routes, editors, charts, PDF viewers, and admin modules load with `defineAsyncComponent`/dynamic `import()`.
- Lazy-load by **route or interaction**, not because "keep the bundle small" and then create a new waterfall when the page opens.
- Provide a fallback that occupies the same space (anti-CLS); do not lazy-load above-the-fold components that make LCP wait for JS.
- Measure: public initial JS ≤ 100 KB gzip (this skill's target); a new dependency must come with a size justification.

### 8.3 Unnecessary re-renders

- `computed` for derived values; do not recompute in the template with a function that creates a new object/array on every render.
- `shallowRef`/`markRaw` for large objects not mutated deeply (chart instance, map, editor).
- Do not `watch` large objects with `deep: true` when you only need one field.
- Keep props and callbacks stable; do not create inline arrays/objects as props to large lists without need.
- Long lists: stable unique keys, virtualization for hundreds of rows, and do not render all data before pagination.
- Animate only `transform`/`opacity`; measure with the Performance panel before claiming "fast".

---

## 9. Anti-Pattern

| Anti-pattern | Consequence | Replace with |
| :--- | :--- | :--- |
| A server-state copy in a `ref` + syncing `watch` | Stale data, update loops | `computed` + one composable |
| A composable returns a positional tuple | Fragile callers | Named object |
| `fetch` inside a component | Duplicate requests, hard to test | Composable from the view |
| Empty `catch {}` | Silent bugs, white screen | Handle / escalate / report |
| Boundary as a `try/catch` replacement | Async errors slip through | Handle at the source + boundary |
| Client-only validation | Dirty data in the DB | Shared schema on the server |
| `isSubmitting` without a guard | Double submit | Check at the start of the handler + disable |
| Filters stored in a store | Not shareable | URL state |
| Errors only in a toast | Lost, not contextual | Per-field errors + banner |
| Demo data as an error fallback | Misleading | Real empty/error state |

---

## 10. Definition of Done Checklist

- [ ] Every piece of state has one clear owner; no manually synced copies.
- [ ] Derived data uses `computed`, not a `ref` updated in several places.
- [ ] Filters/pagination/tabs that must be shared live in the URL.
- [ ] Server state is handled by one composable per domain; components do not call `fetch`.
- [ ] Composables return a named object, `readonly` state, and clean up aborts/listeners in `onScopeDispose`.
- [ ] Old requests are cancelled when input changes; an abort is not shown as an error.
- [ ] The mutation strategy (invalidate / optimistic + rollback / patch) is chosen explicitly and tested.
- [ ] Root/route/feature error boundaries are mounted; fallbacks are honest, recoverable, and free of internal details.
- [ ] Async errors are wrapped in `try/catch` leading to error state; `unhandledrejection` is reported.
- [ ] Forms use the shared schema; the server re-validates with the same schema.
- [ ] Fields have `label`, `aria-invalid`, `aria-describedby`; focus moves to the first error.
- [ ] The submit button has `isSubmitting` + a double-click guard; values are preserved on failure.
- [ ] Risky mutations use an idempotency key.
- [ ] The state matrix (loading/empty/error/unauthorized/success) is complete and visible.
- [ ] Independent requests run in parallel; there is no chained waterfall without reason; old requests are cancelled when filters change.
- [ ] Heavy modules are lazy-loaded per route/interaction; fallbacks occupy the same space (anti-CLS).
- [ ] No expensive re-renders from new objects/arrays in the template, unnecessary `deep: true`, or lists without stable keys.
- [ ] Components are split by role/cohesion, not by line count; no prop drilling >2 levels or one-off generic wrappers.
- [ ] New components/pages are recorded in `docs/ui-manifest.json`; `bun run ui:check` is green.
- [ ] Form composable tests (validation, double submit, error mapping) and boundary fallback tests pass.

---

## 11. Native Web Platform First, Baseline Policy, State Locking & Sandboxed Previews

- **Native Web Platform First:** Prefer native HTML/CSS/Web APIs (`<dialog>` with `showModal()`, `popover` for light-dismiss, CSS container queries, `@starting-style`, View Transitions) before adding third-party JS UI libraries.
- **Baseline Browser Support & Fallback Policy:** Assume **Baseline Widely Available** features are safe without fallbacks. For newer (*Newly Available*) features, add a lightweight progressive fallback or follow the project's explicit browser-support policy.
- **SSR & Bundler Safety for Modern APIs:** Guard `window`/`HTMLElement` in SSR; load polyfills dynamically on the client rather than copying files from `node_modules`; keep `:root` and `@starting-style` top-level/unscoped; generate unique per-instance IDs / `anchor-name`s; and call `showModal()`/`moveBefore()` via refs on non-VDOM-managed nodes.
- **Transitional State Locking:** Guard exclusive async operations (media capture, payment submission, export generation) with explicit transitional states (`idle → starting → active → stopping`) persisted in store/session rather than a bare `isRunning` boolean.
- **Sandboxed Preview Isolation:** Never render untrusted user HTML/JS in the app origin or use `eval()`/`new Function()`. Isolate previews in `<iframe sandbox>` (with `srcdoc` or a separate-origin `Blob` URL).
