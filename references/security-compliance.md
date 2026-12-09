# Rasyiqi Security & Hardening Specification

Security in Rasyiqi projects is built with **Zero Trust** and **Defense in Depth**. Every external interaction and tenant boundary must be defended programmatically.

---

## 1. Anti-SSRF Safe Outbound Fetcher (`safeOutboundUrl`)

Server-Side Request Forgery (SSRF) occurs when an application makes outbound HTTP requests to user-supplied URLs (e.g., custom webhooks, logo downloads, RSS feeds, AI image imports).

### Enforcement:
Before making **any** outbound HTTP call using a user-controlled URL, you **MUST** pass it through the `isSafeOutboundHost` validator.

### Forbidden Targets:
- Loopback addresses (`127.0.0.1`, `localhost`, `::1`).
- RFC 1918 Private IPv4 ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`).
- Link-local and cloud metadata addresses (`169.254.169.254` AWS/GCP metadata).
- Non-HTTP(S) schemes (`file://`, `gopher://`, `ftp://`).
- Domain names that resolve (via DNS lookup) to any of the above IP ranges.

See [safeOutboundUrl.ts](../assets/safeOutboundUrl.ts) for the reference implementation.

---

## 2. Anti-IDOR Multi-Tenant Authorization Guard

Insecure Direct Object Reference (IDOR) happens when an attacker modifies a parameter (e.g., `id=ord_123` or `store_id=xyz`) to view or mutate another tenant's data.

> Untuk implementasi sesi, cookie, password, RBAC permission, dan audit auth, lihat [Auth, RBAC & Session](./auth-rbac-session.md).

### Rule: Never Trust Client Tenant IDs
1. Derive the active `tenantId` / `userId` / `storeId` **strictly from the verified server-side session or JWT**.
2. Never allow queries to omit the tenant check:
   ```typescript
   // ❌ BAD: Vulnerable to IDOR!
   const product = await db.select().from(products).where(eq(products.id, req.params.id));

   // ✅ GOOD: Guaranteed Tenant Isolation
   const product = await db
     .select()
     .from(products)
     .where(
       and(
         eq(products.id, req.params.id),
         eq(products.storeId, session.user.storeId) // Enforced tenant boundary
       )
     );
   ```

---

## 3. Token Privilege Isolation

Applications often have multiple user types interacting with the same underlying entities (e.g., store owners managing a course vs students watching a course).

### Principles:
1. **Separate Token Schemes**: Issue discrete token types for discrete roles (e.g., `x-auth-token` for dashboard sellers vs `x-hub-token` for guest buyers).
2. **Explicit Role Downgrading**: A guest/buyer token must **always** resolve to `role: 'guest'` or `role: 'buyer'`, even if the associated email address happens to belong to a superadmin or seller in another table.
3. **Privilege Boundary**: A guest hub token can never access merchant analytics, mutate product prices, or approve payouts.

---

## 4. HMAC Webhook Verification & Replay Protection

Payment gateways and third-party webhooks must be verified cryptographically:

1. **Raw Body Integrity**: Always compute HMAC over the raw request buffer before JSON parsing.
2. **Timing-Safe Comparison**: Use `crypto.timingSafeEqual` or `Bun.CryptoHasher` to compare signatures, preventing timing side-channel attacks.
3. **Nonce / Timestamp Validation**: Reject webhook requests where the timestamp is older than 5 minutes to defend against replay attacks.

See [verifyWebhookHmac.ts](../assets/verifyWebhookHmac.ts) for the reference implementation.

---

## 5. Input Sanitization & Anti-XSS

1. **Rich Text / HTML Inputs**: Never render raw HTML without sanitizing via DOMPurify or the universal fallback sanitizer [`sanitize.ts`](../assets/sanitize.ts) (which also protects headless/Bun SSR environments lacking `DOMParser`):
   ```typescript
   import { sanitizeHtml, sanitizeCss } from '@/client/utils/sanitize.js';

   const cleanHtml = sanitizeHtml(dirtyHtml);
   const cleanCss = sanitizeCss(dirtyCss); // Decodes hex escapes like \6a\61\76\61 first!
   ```
2. **CSS Unicode Escape Normalization**: Attackers bypass naive `url(javascript:)` regexes using CSS hex escapes (`url(\6a\61\76\61\73\63\72\69\70\74:alert(1))`) or inline comments (`ja/*x*/vascript:`). Always call `normalizeCssEscapes()` BEFORE inspecting CSS URLs/expressions.
3. **Safe Iframes & Delegated Events**: Embedded `<iframe>` sources MUST enforce `https:` (never `javascript:` or `data:`), include a restrictive `sandbox` attribute, and dynamic CTA triggers must use `data-*` attributes with delegated event listeners rather than inline `onclick="fn('...')"`.

---

## 6. HTTP Redirect SSRF & Reverse-Proxy IP Spoofing Defense

1. **Always Use `safeOutboundFetch` (Redirect-Safe)**:
   - Checking `isSafeOutboundUrl(url)` and then calling raw `fetch(url)` is STILL vulnerable to open-redirect SSRF (`302 Location: http://169.254.169.254/`).
   - Always call [`safeOutboundFetch`](../assets/safeOutboundUrl.ts), which enforces `redirect: 'manual'` and validates every redirect hop and every DNS `lookup(..., { all: true })` record.
2. **Never Blindly Trust `X-Forwarded-For` (`resolveClientIp`)**:
   - Reading `headers['cf-connecting-ip'] || headers['x-forwarded-for']` unconditionally allows attackers connected directly via public socket to forge arbitrary IPs, bypassing per-IP rate limits and click deduplication.
   - Always use [`resolveClientIp`](../assets/safeOutboundUrl.ts): only inspect forwarding headers when `server.requestIP(request)` belongs to loopback or RFC1918 private proxy ranges.

---

## 7. Payment Gateway, Credential Equality & Notification Hygiene

1. **UTF-8 Byte-Length `timingSafeEqual` & Exact Secret Match**:
   - Always check `Buffer.from(a, 'utf-8').length === Buffer.from(b, 'utf-8').length` via `safeCompareStrings` (never compare raw `.length` on multi-byte strings) and NEVER use `.includes()` to check API keys, webhook client IDs, or tokens.
2. **Currency + Amount Verification**: Before settling any order `PAID`, verify BOTH `currency` (`IDR`) and paid amount via [`verifySettledAmountAndCurrency`](../assets/verifyWebhookHmac.ts).
3. **No Reflected User Bodies in Public Emails**: Confirmation/auto-receipt emails sent to arbitrary customer-supplied addresses MUST NOT echo raw message/ticket bodies (prevents phishing/spam relay via your domain). Escape failover email HTML, cap external bot payloads (Telegram caption `<= 1024`, message `<= 4096`), and always use function replacers `.replace(tag, () => value)` so `$&` / `$$` inside values never corrupt HTML/templates.
4. **Dynamic Entitlement Re-Checks & Ownership on Utility Routes**: Re-verify active subscriptions (`status = 'ACTIVE' AND endAt > NOW()`) and drip release schedules inside every **write/progress** endpoint too, and enforce `role` + domain ownership checks on quota-consuming triggers (like IndexNow push or SEO crawlers).

---

## 8. Zero-Trust Fields, Log Hygiene & Abuse Control

### A. Jangan pernah percaya field otoritatif dari klien

- `user_id`, `tenant_id`, `role`, `is_admin`, `price`, `discount`, `total`, `status`, dan `owner_id` **tidak boleh** dibaca dari body/query/header sebagai kebenaran.
- Ambil identitas dari sesi server; hitung harga/diskon/total dari DB + aturan bisnis; tentukan status dari state machine server.
- Gunakan DTO allowlist per endpoint. Contoh larangan:

```ts
// ❌ mass assignment: klien bisa mengirim role/price
await db.update(users).set({ ...body }).where(eq(users.id, id))

// ✅ field yang diizinkan saja, sisanya dari server
const input = updateProfileSchema.parse(body) // { name, avatarUrl }
await db.update(users).set(input).where(eq(users.id, session.userId))
```

- Setiap akses resource milik tenant/user lain diverifikasi di query (`WHERE tenant_id = ... AND id = ...`), bukan setelah data diambil.
- IDOR bukan hanya `id`: periksa juga relasi (order → invoice → file), signed URL, dan endpoint ekspor.

### B. Log, error, dan secret hygiene

- Dilarang log password, token, cookie, API key, authorization header, isi kartu, atau PII mentah (email/telepon/alamat/NIK). Redaksi terpusat sebelum output ([Observability](./observability.md) §2).
- Error yang dikembalikan ke publik: kode stabil + pesan aman + `requestId`. Stack trace, SQL, path server, dan respons provider hanya di log internal.
- Jangan mengirim body request mentah ke error tracker/analytics; sanitasi field sensitif dan batasi ukuran payload.
- Secret hanya dari env/secret manager, tidak pernah di bundle client (`VITE_*`), URL query, atau response API.
- `.env`, dump database, dan file backup tidak masuk git/image; rotasi secret yang pernah bocor.

### C. Rate limiting & abuse control

- Rate limit wajib di endpoint autentikasi (login, register, reset password, OTP), endpoint publik mahal (search/export/upload), dan webhook.
- Batasi per IP **dan** per akun/tenant; gunakan `resolveClientIp` yang aman ([§6](#6-http-redirect-ssrf--reverse-proxy-ip-spoofing-defense)), bukan `X-Forwarded-For` mentah.
- Simpan counter di store bersama (Redis/DB) untuk multi-instance; in-memory hanya untuk single instance.
- Respons `429` + `Retry-After`; jangan bocorkan apakah email terdaftar. Untuk auth, gagal berulang memicu backoff/lockout sementara + audit log.
- Batasi ukuran body, jumlah item per request, dan kedalaman JSON; tolak payload di atas ambang sebelum parsing mahal.
