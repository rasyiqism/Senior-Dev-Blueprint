# UX Interaction Design: Task Flow, Interaction States, Accessibility & Onboarding

Interfaces fail not because the color is wrong. They fail because of four things that are invisible in a mockup:

1. **The flow is unclear** — users do not know where to start, what the next step is, or how to go back.
2. **The feedback lies or is missing** — buttons do not react, actions succeed without confirmation, loading never ends, errors with no way out.
3. **It cannot be used by some people** — the keyboard cannot reach things, focus is lost, screen readers do not know what changed, contrast and touch targets are below threshold.
4. **Onboarding blocks instead of helping** — mandatory tours, stacked modals, and fake sample data users must clean up themselves.

This document defines **task flow, feedback rhythm, accessibility contract, and first-run**—not color, layout, or tokens. Visual rules are in [UI/UX & Design Craft](./ui-ux-craft.md), layout in [Open Layout & Mobile-First](./open-layout-mobile-first.md), tokens in [Design System](./design-system.md), state and form ownership in [Frontend Architecture](./frontend-architecture.md), and the component list in [UI Consistency & Memory Law](./ui-consistency-memory.md).

---

## 1. Core Laws

1. **One screen, one job.** Every page answers one question: "what can I finish here?" If there are two equal goals, split them into two routes.
2. **Primary action visible without scrolling.** At 390px, the main action must appear before the first fold or in a persistent thumb zone.
3. **Every action has a visible consequence.** Click → instant change, or a clear pending state, or the reason it cannot happen.
4. **Do not guess the user's intent.** Button labels name the outcome ("Save", "Send", "Delete"), not the mechanism ("OK", "Process", "Continue").
5. **Recognition over recall.** Relevant choices are shown where the decision is made; users do not need to remember codes, IDs, or previous steps.
6. **Reversible > confirm.** Actions that can be undone execute immediately + `Undo`. Confirmation only for permanent and expensive ones.
7. **Failure must have a way out.** Every error states what failed, what to do, and provides a button to do it.
8. **Speed is felt, not measured in a dashboard.** Feedback < 100ms feels instant; above 1 second there must be progress; above 10 seconds it must be leave-able.
9. **Accessibility is a form of interaction, not an add-on.** Keyboard, focus, labels, contrast, and touch targets are part of component state—not a separate task at the end.
10. **Onboarding is the first successful job**, not a tour to skip. Empty states and seed data are the real onboarding.
11. **Do not ask for permission before needed.** Notification, location, or camera permission is requested when the action is used, with a one-line reason.
12. **Every flow has a way home.** `Esc`, back button, breadcrumb (desktop), and correct URL—users must not be trapped on a screen with no exit.

---

## 2. Task Flow & Information Architecture

### 2.1 Task formula

Before building a component, write one sentence:

> **"As a <role>, I want <outcome> so that <reason>, and I am done when <proof>."**

Examples:

- ❌ "An orders page with a table and filters."
- ✅ "As an admin, I want to mark an order as paid so that stock decreases, and I am done when the status changes and stock updates."

"Proof of done" determines the test criteria. Without it, the UI is just a collection of fields.

### 2.2 Mandatory flow skeleton

Every task flow must be drawable in five nodes. If a node is missing, the flow is not finished:

```text
Entry
   │  where does the user come from? (nav, link, notification, deep link, URL)
   ▼
Orient
   │  where am I? what can I do here? (title, context, state)
   ▼
Act
   │  one primary action; as few fields as possible; prefill from context
   ▼
Feedback
   │  pending → success/failure, with real proof (new row, status, number)
   ▼
Exit / Recovery
      back to the list, see the result, or fix the error without losing input
```

Rules per node:

| Node | Must have | Do not |
| :--- | :--- | :--- |
| **Entry** | Page title + one clear action; a deep link that opens the same context | Empty screen with no hint, or a dashboard that demands scrolling to find the task |
| **Orient** | Active entity/context name; current state (status, which step) | Stacked breadcrumbs on mobile; duplicate title in header and body |
| **Act** | Minimum fields, prefill from context, inline validation | Re-asking for data the system already knows |
| **Feedback** | Pending state, specific success result, solutive error | A "Success" toast without saying what succeeded |
| **Exit** | Clear way back; result stays visible | Redirect to a neutral page with no explanation |

### 2.3 Flow map (fill in before writing UI)

For each feature, fill in this table in the map file ([Codebase Structure & Modularity Law](./codebase-structure-modularity.md) §2):

| Column | Content |
| :--- | :--- |
| **Task** | One sentence of the task formula in §2.1 |
| **Entry** | Route + trigger element (nav, button, link, notification) |
| **Steps** | Maximum 3 steps before the primary action; beyond that, split the flow |
| **Primary action** | One label, one button |
| **Proof of success** | What changes on screen (row, status, number, reference number) |
| **Failure** | Possible errors + how to recover (retry, edit, contact admin) |
| **Time** | Target completion time (e.g. < 20 seconds to mark paid) |
| **Size** | Event recorded (see §7) |

If the "Proof of success" column cannot be filled, the feature has no definition of done.

### 2.4 Navigation & information architecture

- **Maximum 5 primary destinations** in the primary nav (mobile bottom bar 5, sidebar 5–7 with grouping). Beyond that, group them or move them to search/settings.
- **Navigation label = the noun users look for** ("Orders", "Products", "Reports"), not internal structure ("Transaction Module").
- **One route, one task.** Do not stack several domains onto one giant scroll page ([UI/UX Craft](./ui-ux-craft.md) §3.0).
- **Tab = state in the URL**, not a local `ref`. A tab that cannot be shared is a tab that will be reported as a bug.
- **Maximum depth 3 levels** from the main nav. A 4th level means the IA needs flattening.
- **Back must be safe.** The back button must not discard a draft without warning, and must not point to a page that is no longer relevant (e.g. after submit).
- **Search beats deep menus.** If users know the object's name, provide direct search (`Cmd+K` / search icon) instead of forcing them through a hierarchy.

### 2.5 Friction budget

Friction is not always bad. Place it only at risky points:

| Situation | Correct friction | Wrong friction |
| :--- | :--- | :--- |
| Delete data permanently | Confirmation dialog + type the entity name | A "Are you sure?" modal for every click |
| Send money / pay | Amount summary + confirmation | A 3-step form for an already-selected amount |
| Change a rare setting | Separate form / modal | A multi-step wizard with progress |
| Reversible action | Immediate + `Undo` | Pop-up confirmation |
| Fill a long form | Auto-save draft | "Changes will be lost" warning on every navigation |

Rule: **friction is added to prevent loss, not to show that the system is serious.**

---

## 3. Interaction States & Feedback Lifecycle

The per-component state matrix is in [UI Consistency & Memory Law](./ui-consistency-memory.md) §7. This section governs **transitions between states and the feedback rhythm**—what makes a state feel right, not just present.

### 3.1 The user's three questions for every action

After every interaction, the user must be able to answer without guessing:

1. **What just happened?** (the click registered)
2. **Did it succeed?** (proof, not assumption)
3. **What next?** (continue or recover)

If any of these is unanswered within 1 second, the state is not complete.

### 3.2 Feedback time budget

| Duration | Perception | What must be there |
| :--- | :--- | :--- |
| **0–100ms** | Instant | Immediate visual change: `active:scale`, row highlight, checked checkbox |
| **100–300ms** | Fast | Optimistic update or a subtle indicator (spinner in the button, not a screen overlay) |
| **300ms–1s** | Noticeable | Explicit pending state: `Saving…` button + disabled, skeleton in the data area |
| **1–10s** | Long | Readable progress (percentage, step, item count), still cancellable |
| **>10s** | Very long | Make it a background job + result notification; do not hold the user on the screen ([Background Jobs](./background-jobs-queue.md)) |

Additional rules:

- **Do not show a spinner below 300ms**—a spinner flash is worse than none.
- **Never show fake progress** (a bar that stops at 90%). If progress is unknown, use an indeterminate indicator + stage text.
- **The indicator must be proportional to the area that changes.** Reloading one row is no reason to block the whole page.

### 3.3 Async action cycle

```text
idle ──click──▶ pending ──success──▶ success ──▶ (back to idle / move context)
                 │
                 └──failure──▶ error ──retry──▶ pending
                              └──edit──▶ idle (input preserved)
```

Contract per state:

| State | What shows | What is locked | What is announced |
| :--- | :--- | :--- | :--- |
| `idle` | Action active | — | — |
| `pending` | Progress label (`Saving…`), small spinner, `aria-busy="true"` | The same button (double-click guard), not the whole form | `aria-live="polite"` if > 1s |
| `success` | Specific proof: new row, changed status, reference number, brief toast | — | `role="status"` |
| `error` | In-context message + recovery action (Try again / Fix) | Only the failed action; input preserved | `role="alert"` |

Double-submit guard and form state machine implementation are in [Frontend Architecture](./frontend-architecture.md) §6.3.

### 3.4 Skeleton, spinner, or progress?

| Situation | Correct choice | Reason |
| :--- | :--- | :--- |
| First data load, layout known | **Skeleton** with the same aspect ratio | Preserves layout, prevents CLS |
| Reloading data already shown | Subtle indicator in the header/button (spinning `refresh`) | Do not remove content that is already useful |
| Short action (< 1s) | State on the button | Other areas must not flicker |
| Long multi-stage process (upload, import) | **Progress + stage** ("Uploading 3/12") | Users know it is still running |
| Search-as-you-type | Dim old results + a small indicator | No skeleton on every keystroke |

Skeletons must **resemble the final shape** (row count, height, column width). A generic skeleton that differs from the real content only adds layout jumping.

### 3.5 Disabled, read-only, or hidden?

| Condition | Treatment | Notes |
| :--- | :--- | :--- |
| Action not yet valid (form incomplete) | **Disabled** + visible reason (missing field, not a mysterious tooltip) | Do not disable without explaining |
| Action not allowed by role | **Hide** if it truly is not their job; **disabled + reason** if its existence is important to understand | Security stays on the server ([Auth & RBAC](./auth-rbac-session.md)) |
| System-owned data | **Read-only** with a clear presentation (not a gray input) | Read-only ≠ disabled |
| Action in progress | **Temporarily disabled** with a progress label | Not disappearing |
| Feature not yet available | **Do not show** | Dead affordances are banned ([UI/UX Craft](./ui-ux-craft.md) §2.13) |

### 3.6 Destructive & reversible actions

- **Reversible** (archive, hide, move): execute immediately, show `Undo` for 5–8 seconds, and provide the same path elsewhere once the toast disappears.
- **Permanent** (delete account, delete transactional data): confirmation that names **the object** ("Delete 3 orders?"), not "Are you sure?"; request extra confirmation only for major loss (type the name, check a statement).
- **Financially risky**: show a summary before executing, without optimistic update ([Frontend Architecture](./frontend-architecture.md) §3.2).
- **Do not use `window.confirm`/`alert`** for anything that is part of the main flow—it cannot be styled, cannot be accessed well, and blocks the entire tab.

### 3.7 Overlay, focus, and blocking

- **Loading does not block** unless the action truly must not be preceded (payment). Block with an overlay only if there is a risk of duplication.
- **Modal/sheet must have**: `role="dialog"`, `aria-modal="true"`, label from the title, focus moved to the first meaningful element, `Esc` closes (unless a destructive process is running), focus returns to the trigger on close.
- **Do not stack overlays** (dialog on top of dialog on top of toast). If you need two levels, the design is wrong.
- **A toast must not be the only source of important information.** Errors that need action must stay in context.

---

## 4. Operational Accessibility

Minimum target: **WCAG 2.2 AA**. Accessibility here is operational—things that must be written in code, not statements of intent.

### 4.1 Keyboard: a complete path without a mouse

Every flow that can be completed with a mouse must be completable with a keyboard:

- **Tab order follows visual order and meaning.** Do not use positive `tabindex`; set the order with the DOM structure.
- **Focus is always visible.** `focus-visible:outline-2 focus-visible:outline-offset-2`; `outline: none` without a replacement is forbidden.
- **Focus must not be hidden behind a sticky header/bottom bar** (WCAG 2.4.11). Set `scroll-margin-top` to the header height.
- **`Esc` closes** dialogs, sheets, dropdowns, and selection modes.
- **Shortcuts only with modifiers** (`Cmd/Ctrl+K`, `Cmd+S`), never a bare letter while focus is in an input.
- **Skip link** to the main content as the first focusable element.
- **Composite components** (tabs, menus, toolbars) use one tab stop + arrows (`roving tabindex`), not every item as a tab stop.

```html
<!-- Skip link: visible on focus, not permanently hidden -->
<a
  href="#main"
  class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50
         focus:rounded-md focus:bg-slate-950 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
>
  Skip to content
</a>
<main id="main" tabindex="-1">…</main>
```

```ts
// Dialog: store the trigger, move focus, restore on close
const previouslyFocused = document.activeElement as HTMLElement | null

function openDialog(el: HTMLElement) {
  previouslyFocused?.setAttribute('data-return-focus', '')
  el.querySelector<HTMLElement>('[data-autofocus]')?.focus()
}

function closeDialog() {
  previouslyFocused?.focus()
}
```

### 4.2 Semantics before ARIA

| Need | Correct element | Do not |
| :--- | :--- | :--- |
| Navigation | `<a href>` | `<div onclick>` |
| Action | `<button type="button">` | `<a href="#">` for an action |
| Form | `<form>` + `<label for>` | Placeholder as a label |
| Section heading | `<h2>`/`<h3>` in order | `<div class="text-xl font-bold">` |
| Data table | `<table>` + `<th scope>` + `<caption>` | A `div` grid for tabular data |
| Status | `role="status"` / `role="alert"` | Color alone |

Rule: **ARIA only for what HTML cannot express.** `role="button"` on a `div` without a keyboard handler is a bug, not accessibility.

### 4.3 Screen reader announcements

- **Dynamic changes** (toast, save result, form error) are announced via a live region: `role="status"` for info, `role="alert"` for errors.
- **One live region per page** for system messages; do not create a new live region for every notification.
- **`aria-busy="true"`** on the area that is reloading, and remove it when done.
- **Decorative icons** `aria-hidden="true"`; an icon that is the only button label must have an `aria-label`.
- **Form errors**: `aria-invalid="true"` + `aria-describedby` to the error message, and focus moves to the first invalid field ([Frontend Architecture](./frontend-architecture.md) §6.4).
- **Content images** have `alt` that explains the purpose, not the file name; decorative images `alt=""`.

```html
<!-- Toast: one live region, message replaced, not stacked -->
<div role="status" aria-live="polite" class="sr-only" data-toast-region></div>
```

### 4.4 Contrast, target size, and zoom

| Rule | Threshold | Notes |
| :--- | :--- | :--- |
| Normal text | ≥ 4.5:1 | Including placeholder and secondary text |
| Large text (≥ 24px or 18.66px bold) | ≥ 3:1 | — |
| Component borders & functional icons | ≥ 3:1 | Against the adjacent background |
| Focus | ≥ 3:1 against the surroundings | Must be visible in light & dark |
| Touch target (web) | ≥ 24×24px (WCAG 2.2), **our standard 44×44px** | Spacing between targets ≥ 8px |
| Small target spacing | May be < 24px if there is ≥ 24px spacing to other targets | Exception policy 2.5.8 |
| Text zoom 200% | Without losing content/function | Test at 390px + zoom |
| Reflow 320px | Without horizontal scroll | Except intentional tables/rails |

Contrast is measured, not guessed. Check the token pairs actually used in [Design System](./design-system.md), including text on tint and disabled buttons (disabled is exempt from WCAG, but must still read as "inactive", not invisible).

### 4.5 Motion, time, and sensory

- Respect `prefers-reduced-motion`: turn off parallax, marquee, and entrance animations; leave short opacity transitions.
- No content that flashes > 3 times per second.
- No non-extendable time limit for core tasks (an expiring session must warn + offer to continue).
- **Drag & drop must have a button alternative** (WCAG 2.5.7)—e.g. "Move up" in the item menu.
- Authentication must not rely on cognitive/memory tests (WCAG 3.3.8)—support password managers, do not block paste.

### 4.6 Accessibility prohibitions

| Prohibition | Consequence |
| :--- | :--- |
| `outline: none` without a replacement | Keyboard users lose their position |
| `onclick` on a `div` without `role`/keyboard | Cannot be operated |
| Placeholder as the only label | Disappears when typing, not read well |
| Error shown only in red | Unreadable for color blindness/screen readers |
| `aria-label` overriding already-clear text | Duplicate labels confuse |
| A live region for every tiny update | Screen readers get flooded |
| Modal without focus trap & restore | Focus escapes behind the screen |
| Autofocus on a full page | Skips context; only for dialogs/first field of short forms |
| Text inside images | Cannot be zoomed/read |
| `user-scalable=no` | Violates zoom |

---

## 5. Onboarding & First-Run

### 5.1 Principles

Good onboarding is **the first successful job**, not an explanation before work. Priority order:

1. **An empty state that guides** — the empty state explains the value + one action.
2. **Enough real data** — seed demo data that can be deleted, not fake data in components.
3. **In-place guidance** — one-line tooltip/help when a field is confusing.
4. **Optional tour** — only if the product truly cannot be understood from the screen; always skippable and never shown again.

### 5.2 Empty state as onboarding

An empty state is not decoration. It must answer: what is this, why is it empty, and what is the first step.

| Part | Content | Example |
| :--- | :--- | :--- |
| Title | The state, not an apology | "No orders yet" |
| Explanation | One sentence of cause/effect | "Orders from your store will appear here." |
| Primary action | One step that can be done immediately | "Create order" / "Connect store" |
| Secondary action | Documentation/example, at most one | "See example" |
| Illustration | Optional, neutral, no pleading character | A single line icon |

Distinguish three states that are often mixed up:

| State | Cause | Message | Action |
| :--- | :--- | :--- | :--- |
| **Empty** | No data yet | "No products yet" | Create the first product |
| **No result** | Filter/search does not match | "No results for \"shirt\"" | Clear filter / change keyword |
| **Error** | Failed to load | "Products failed to load" | Try again / contact admin |

Showing an empty state when a request fails is a lie that makes users create duplicate data.

### 5.3 Progressive disclosure

- Show **required fields** first; advanced fields behind an expandable "More options".
- Do not hide information that changes a decision (price, fees, deadline).
- Rare settings move to a modal/separate page ([UI/UX Craft](./ui-ux-craft.md) §8.B), not stacked on top of the working table.
- Every time you hide something, make sure there is a discoverable path without guessing.

### 5.4 Permission priming

- Request permission **when the feature is used**, not when the app opens.
- Explain the benefit in one line before the browser prompt: "Enable notifications so new orders show up immediately."
- If denied, do not repeat the prompt; provide manual settings and keep working.
- Do not request permissions the current flow does not use.

### 5.5 Sample data & seeds

- Demo data **only from the seed script**, deterministic and deletable ([Seed-First Data Law](./seed-first-law.md)).
- Do not use `items.length ? items : DEMO` as a substitute for an empty state.
- If you provide "sample content", label it clearly and give a delete button; do not mix it with user data.
- Once users have real data, the onboarding checklist disappears by itself—not lingering as decoration.

### 5.6 Adoption checklist (optional, non-blocking)

If the product needs several steps to become "active", show a brief checklist on the home page:

- Maximum 4 steps, each one action.
- Shows real progress (computed from data, not a `localStorage` value that can go stale).
- Can be permanently dismissed; does not reappear after completion.
- Do not make it a modal that blocks work.

### 5.7 Onboarding anti-patterns

| Anti-pattern | Consequence | Replace with |
| :--- | :--- | :--- |
| A mandatory 5-step tour before you can click | Users bounce | Empty state + contextual tooltips |
| A "Welcome" modal on every login | Annoying | Show once, dismissible |
| Fake data that cannot be deleted | Corrupts reports | Labeled seed + reset button |
| Asking for 6 permissions on app open | All denied | Priming when the feature is used |
| Onboarding video as the only guide | Cannot be skimmed | 3 lines of text + a link |
| Hiding core features behind a tour | Never found | Clear nav + search |

---

## 6. System Messages: Empty, Error, Success, Confirmation

Concise wording standards are in [UI/UX Craft](./ui-ux-craft.md) §5. This section governs **message content**.

### 6.1 Error message formula

> **What failed + why (if known) + what to do.**

| ❌ Bad | ✅ Good |
| :--- | :--- |
| "Something went wrong" | "Order failed to save. The connection dropped—check your network and try again." |
| "Invalid input" | "Email is incomplete. Example: name@store.id" |
| "Error 500" (raw to the user) | "The server is having trouble. Try again in a few minutes. Code: 500." |
| "Unauthorized" | "Your session ended. Log in again to continue." |
| "Insufficient stock" | "Only 2 left in stock, you requested 5. Reduce the quantity or pick another variant." |

Rules:

- Name **the object and the action**, not internal codes.
- Do not blame the user ("You filled it in wrong"); state what is needed.
- Include a code/`requestId` for unexpected errors so they can be reported ([Observability](./observability.md)).
- Never show stack traces, SQL, or internal messages.
- An error that can be fixed in place must provide the control (field, button, link).

### 6.2 Success messages

- Name the specific result: "Order #1042 marked paid", not "Success".
- If there is a natural next step, offer it once (view the order / create another), do not force it.
- Success visible on screen (status changed) needs no extra toast—avoid double confirmation.

### 6.3 Confirmation

- Title = a specific question with the object: "Delete 3 orders?"
- Body = the real consequence: "Payment history is kept. This action cannot be undone."
- Button = the same verb as the title ("Delete"), not "Yes"/"OK".
- The destructive button is rose-colored and **not** the default focus for a risky action.
- For reversible actions, do not use confirmation—use undo.

### 6.4 Tone of voice

- Calm, direct, without blame and without jokes.
- User language, not database language (`bill`, not `invoice_record`).
- Consistent: one term for one concept across the app and locale ([Modular i18n](./modular-i18n.md)).
- No exclamation marks, all-caps, or emojis in system messages.

---

## 7. UX Review & Measurement

### 7.1 Heuristic walkthrough (before release)

Run the main flow as a new user, at 390px and desktop, with keyboard only:

| # | Question | Pass if |
| :--- | :--- | :--- |
| 1 | Can the main task be completed without scrolling to find a button? | The primary action is visible |
| 2 | Is it clear what happened after every click? | There is feedback < 300ms |
| 3 | Can the entire flow be completed with the keyboard? | Focus visible, order sensible, `Esc` works |
| 4 | Does the error name the fix step? | There is a recovery action on screen |
| 5 | Are empty, empty-because-filtered, and failed distinguished? | Three different views |
| 6 | Can users cancel a wrong action? | Undo or confirmation matching the risk |
| 7 | Is the draft lost on navigation/refresh? | There is a warning or a saved draft |
| 8 | Are permissions requested when needed? | Contextual prompt |
| 9 | Is the text still readable at 200% zoom? | No content is clipped |
| 10 | Do users know where to go after finishing? | There is a next step / way back |

### 7.2 Metrics worth recording

Record events at task boundaries, not every click:

| Metric | Definition | Why |
| :--- | :--- | :--- |
| **Task completion** | Percentage of flows that reach proof of success | Measures real failure |
| **Time to complete** | Median time from entry to success | Finds extra steps |
| **Error rate per step** | Validation/server errors per field | Finds confusing labels/validation |
| **Abandonment** | Exit before success | Finds friction |
| **Retry rate** | Retries after failure | Measures error message quality |
| **Empty-state action rate** | Clicks on an action from the empty screen | Measures onboarding |

Rule: **do not measure without action.** Every metric has an owner and a threshold; if not, delete the event. Do not record PII in events ([Observability](./observability.md)).

### 7.3 Test with real users (lightweight)

- 3–5 people per round is enough to find major problems.
- Give a task, not instructions: "Mark this order as paid", not "click the button in the top right".
- Record where they stop, not their opinion on colors.
- Fix the single biggest problem, repeat—do not collect 30 findings and change nothing.

---

## 8. Anti-Patterns

| Anti-pattern | Consequence | Replace with |
| :--- | :--- | :--- |
| Primary action below the fold / hidden in a menu | Task not found | Action in the header/thumb zone |
| Button without a pending state | Double submit, duplicate data | `isSubmitting` + guard |
| "Success" toast without the object | Users are unsure | Name the specific result |
| Empty state on a failed request | Users create duplicate data | Distinguish empty/no-result/error |
| Full-screen spinner for a small action | Feels slow and blocks | State on the button/related area |
| Confirmation for every action | Users auto-click "Yes" | Undo for reversible actions |
| Mandatory tour before you can work | Users bounce | Empty state + contextual help |
| Permissions requested up front | Mass denial | Priming when the feature is used |
| Clickable `div` without keyboard | Inaccessible | `<button>`/`<a>` |
| Errors only in a toast | Gone before it is read | Error stays per field + banner |
| Filters in a local `ref` | Cannot be shared/refreshed | URL state |
| 5-step wizard for a 4-field form | Friction without benefit | One page + sections |
| Focus lost after a modal closes | Keyboard users are lost | Restore focus to the trigger |
| "OK"/"Process" button labels | Outcome unclear | Outcome verb ("Save") |
| Permanent fake sample data | Reports and trust break | Labeled seed + reset |

---

## 9. Definition of Done Checklist

**Flow**

- [ ] Task written in one sentence + proof of done.
- [ ] Flow map filled: entry, steps (≤3), primary action, proof of success, failure path.
- [ ] Primary action visible at 390px without scrolling to search.
- [ ] There is a clear way back/home; back does not discard a draft without warning.

**State & feedback**

- [ ] Every async action has `idle → pending → success | error` and a double-click guard.
- [ ] Loading, empty, no-result, error, unauthorized, and success are distinguished and tested.
- [ ] Feedback < 300ms for fast actions; progress for > 1s; background job for > 10s.
- [ ] Skeletons resemble the final shape; no spinner flash < 300ms.
- [ ] Reversible actions use undo; permanent actions use a specific confirmation.
- [ ] Disabled always has a visible reason; unfinished features are not shown.

**Accessibility**

- [ ] The entire flow completes with the keyboard; focus is visible and not covered by a sticky bar.
- [ ] Interactive elements use the correct semantic element (not `div onclick`).
- [ ] Forms: connected labels, `aria-invalid` + `aria-describedby`, focus to the first error.
- [ ] Dialog/sheet: `role="dialog"`, focus enters, `Esc`, focus returns to the trigger.
- [ ] Dynamic changes are announced through one live region; decorative icons `aria-hidden`.
- [ ] Text contrast ≥ 4.5:1, borders/icons ≥ 3:1, touch targets ≥ 44px (spacing ≥ 8px).
- [ ] Text stays readable at 200% zoom and without horizontal scroll at 320px.
- [ ] `prefers-reduced-motion` respected; no non-extendable time limits; paste is not blocked.

**Onboarding**

- [ ] Empty state explains the value + one action; not fake data.
- [ ] Demo data only from a labeled seed, deletable.
- [ ] Permissions requested when the feature is used, with a reason; denial does not block.
- [ ] No tour/opening modal that blocks work; guidance is skippable.
- [ ] Adoption checklist (if any) is based on real data, dismissible, disappears when complete.

**Verification**

- [ ] The 10-question walkthrough in §7.1 runs at 390px + desktop, keyboard only.
- [ ] Empty/error/failed views are tested with the network off and a filter that returns no results.
- [ ] The **4-Block Delivery Gate** in [`ui-ux-craft.md` §14](./ui-ux-craft.md#14-mandatory-4-block-delivery-gate-passfail-report) passes with recorded click-through evidence and zero console errors.
