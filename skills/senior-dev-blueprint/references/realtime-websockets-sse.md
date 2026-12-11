# Realtime Systems: SSE & WebSockets

Architecture and reliability rules for live updates, notifications, collaborative presence, and streaming feeds.

---

## 1. Choose the Simplest Transport That Fits

- **Default to Server-Sent Events (SSE)** for one-way server → client updates (AI streams, job progress, live dashboards, notifications). SSE works over standard HTTP/2, supports native browser `EventSource` reconnect, and avoids WebSocket proxy headaches.
- **Use WebSockets** only when low-latency bidirectional messaging is genuinely required (collaborative editing, live chat typing/presence, multiplayer state).
- **Use short-interval polling or manual refresh** if updates happen less than once per minute—do not hold open thousands of idle sockets unnecessarily.

---

## 2. Authentication & Tenant Isolation

- **Authenticate at handshake time:** Verify the server session cookie (`__Host-` session) or short-lived signed ticket during the HTTP upgrade / SSE `GET` request. Never trust a `userId` or `tenantId` sent in a post-connect WebSocket message.
- **Re-check authorization on subscription:** When a client subscribes to a channel (`order:123`, `org:abc`), verify `tenantId` membership on the server before attaching the listener.
- **Revoke on logout/permission loss:** Close active sockets/streams when a session is revoked or membership is removed.

---

## 3. Heartbeats, Reconnects & Backpressure

- **Send periodic heartbeats** (e.g. `: ping\n\n` every 15–25s for SSE, or WebSocket `ping`/`pong` frames) so reverse proxies (Nginx/Cloudflare) do not silently drop idle connections, and close dead sockets promptly.
- **Exponential backoff + jitter on client reconnect:** Never reconnect in a tight `0ms` loop (which DDoS-es your own server after a deploy). Use capped backoff (`1s → 2s → 4s → ... max 30s`) with random jitter and resume from `Last-Event-ID` when order/completeness matters.
- **Clean up on unmount:** Always close `EventSource` / `WebSocket` and clear reconnect timers in `onBeforeUnmount()` / `onScopeDispose()`.
- **Protect against slow consumers (backpressure):** Bound per-connection outbound buffers; drop or coalesce stale UI updates rather than letting one slow client exhaust server RAM.

---

## 4. Multi-Instance Fan-Out & Graceful Shutdown

- **Never rely on in-memory `Map` alone** if running >1 app container: publish events via Redis Pub/Sub, Postgres `LISTEN/NOTIFY`, or a message broker so all instances deliver updates.
- **Graceful shutdown:** On `SIGTERM`, stop accepting new upgrades, broadcast a brief reconnect hint or close cleanly with code `1001`, and drain within the shutdown timeout.
