# Chrome Extensions (Manifest V3) Reference

Production guardrails for building and debugging Chrome Extensions using Manifest V3. Apply these rules whenever a project targets browser extensions alongside or on top of the core web stack.

---

## 1. Manifest, Icons & Action Surface

- **Real icon files only:** Every icon path in `"icons"`, `"default_icon"`, `chrome.action.setIcon`, or `chrome.notifications.create` (`iconUrl`) must point to an actual image file at the exact pixel size (`16`, `48`, `128`), or omit `"icons"` / `"default_icon"` so Chrome uses its default icon. For runtime notifications, you can also generate a data URL via `OffscreenCanvas`.
- **`"action"` key required:** Calling `chrome.action.setBadgeText`, `setIcon`, or `onClicked` without `"action": {}` (or `"action": { "default_popup": ... }`) in `manifest.json` throws `TypeError: Cannot read properties of undefined`.
- **Side panel trigger required:** Declaring `"side_panel": { "default_path": "..." }` alone does not open it. Either:
  - omit `default_popup` and call `chrome.sidePanel.open({ windowId: tab.windowId })` in `chrome.action.onClicked` (or `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` — **never** `openPanelOnActionIconClick`), or
  - add a button inside the popup that calls `chrome.sidePanel.open()`.
- **DevTools panel paths:** `chrome.devtools.panels.create(title, icon, pagePath)` resolves `pagePath` relative to the **extension root**, not relative to the devtools script directory.

---

## 2. Service Worker Lifecycle & Ephemeral State

- **Never store state in module variables:** MV3 service workers terminate after ~30s of inactivity. Persist state in `chrome.storage.local` / `chrome.storage.session` and read on every event.
- **No long timers:** Use `chrome.alarms` instead of `setTimeout` / `setInterval` in service workers.
- **Transitional state locking:** Guard exclusive operations (`chrome.tabCapture.getMediaStreamId()`, recording, single-flight sync) using transitional states (`'idle' | 'starting' | 'active' | 'stopping'`) stored in `chrome.storage.session` so rapid double-clicks do not trigger concurrent-operation errors.

---

## 3. Permissions, Content Scripts & Offscreen Documents

- **`tab.url` requires `"tabs"` permission:** Without `"tabs"` (or host permission), `tab.url` silently returns `undefined`.
- **`activeTab` gesture boundary:** `activeTab` only grants temporary tab access on direct user gestures (action icon click, context menu, command shortcut, omnibox) — **not** from buttons inside a side panel or popup. Use `"tabs"` + `"host_permissions"` when side-panel/popup UI needs ongoing tab access.
- **Content script batching:** Batch large DOM mutations inside `requestAnimationFrame` and yield (`if (globalThis.scheduler?.yield) await scheduler.yield()`) so host pages remain responsive.
- **Offscreen document restrictions (`chrome.offscreen`):** Offscreen documents have **no access** to most `chrome.*` APIs (`chrome.downloads`, `chrome.tabs`, `chrome.action`, etc.). Only `chrome.runtime.sendMessage` / `onMessage`, `chrome.runtime.getURL`, and standard Web APIs (DOM, `MediaRecorder`, `Canvas`, `Web Audio`) are available. Do Web API work in the offscreen document and bridge `chrome.*` calls to the service worker via `chrome.runtime.sendMessage`.

---

## 4. CSP Sandboxing, Async Messaging & Identity

- **Sandboxed code execution:** Extension CSP blocks `eval()`, `new Function()`, and inline `<script>` in extension pages. Run untrusted or dynamic HTML/JS only inside a manifest `"sandbox"` page (`postMessage`), a `Blob` URL (`URL.createObjectURL`), or `<iframe srcdoc>`.
- **Async/await + `return true`:** Prefer `async/await` over `.then()` chains. In `chrome.runtime.onMessage.addListener`, if responding asynchronously with `sendResponse`, run an async IIFE and synchronously `return true` to keep the message channel open.
- **User feedback on context menus:** Always confirm context-menu actions visibly (badge flash, `chrome.notifications`, or an injected toast).
- **Stable OAuth extension ID (`chrome.identity`):** Pin `"key"` in `manifest.json` during unpacked development so the extension ID matches your OAuth client, and update the OAuth client with the Chrome Web Store-assigned ID after publishing.

---

## 5. Verification (Chrome DevTools MCP)

When verifying an unpacked extension with Chrome DevTools MCP (`--categoryExtensions`):
1. `install_extension` → capture extension ID via `list_extensions`.
2. `trigger_extension_action` to test popup/side panel.
3. `evaluate_script` with `serviceWorkerId` (omit `pageId`) to inspect SW state, and with `pageId` (omit `serviceWorkerId`) to inspect content-script DOM changes.
