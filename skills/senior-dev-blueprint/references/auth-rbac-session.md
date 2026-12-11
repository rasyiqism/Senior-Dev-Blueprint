# Rasyiqi Auth, RBAC & Session Specification

Identity is the foundation of security. First law: **identity and tenant always come from the server session, never from the body, query, or headers sent by the client.** This document complements [Security & Compliance](./security-compliance.md) (anti-IDOR, token isolation) and [Architecture Patterns](./architecture-patterns.md) (transactions & concurrency).

---

## 1. Identity Model

Separate **global identity** from **tenant membership**. One email can be staff at store A and owner at store B.

```text
users          id, email (citext), passwordHash, emailVerifiedAt, createdAt
memberships    id, userId, tenantId, role, status, createdAt   -- unique(userId, tenantId)
sessions       id, userId, tokenHash, activeTenantId, expiresAt, idleExpiresAt,
               createdAt, lastSeenAt, ipHash, userAgentHash, revokedAt
api_tokens     id, userId, tenantId, name, tokenHash, scopes, expiresAt, lastUsedAt, revokedAt
audit_events   id, tenantId, actorUserId, action, targetType, targetId, ipHash, meta, createdAt
```

Rules:
- `memberships` is the only source of the active `tenantId` + `role`.
- `activeTenantId` on the session must be revalidated against `memberships` on every request (membership can be revoked).
- Never store role in a cookie/JWT that cannot be revoked; a changed role must take effect immediately.

---

## 2. Sessions: Opaque Token, Not JWT for Login Sessions

For browser sessions, use an **opaque random token** hashed in the database. JWT is good for service-to-service, bad for instant logout and revocation.

```ts
// issue: 32 random bytes, store ONLY the hash
const raw = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
const tokenHash = new Bun.CryptoHasher('sha256').update(raw).digest('hex')
await db.insert(sessions).values({
  userId, activeTenantId, tokenHash,
  expiresAt: new Date(Date.now() + 30 * 864e5),      // absolute 30 days
  idleExpiresAt: new Date(Date.now() + 7 * 864e5),   // idle 7 days
})
// set cookie: __Host-sid (see §3)
```

```ts
// verify: hash -> lookup -> check 3 things
const tokenHash = new Bun.CryptoHasher('sha256').update(raw).digest('hex')
const [s] = await db.select().from(sessions).where(
  and(eq(sessions.tokenHash, tokenHash), isNull(sessions.revokedAt))
)
if (!s || s.expiresAt < now() || s.idleExpiresAt < now()) return null
```

Session rules:
- **Rotate** the token on login, on role/tenant change, and after step-up auth. Delete the old session.
- **Idle expiry** is extended at most once every few minutes (avoid a write on every request).
- **Revoke all sessions** on password change, email change, or account deactivation.
- Cap the number of active sessions per user (e.g. 10) and provide "sign out of all devices".

---

## 3. Browser Cookies

```ts
setCookie(headers, '__Host-sid', raw, {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
})
```

- The `__Host-` prefix requires `Secure`, `Path=/`, and no `Domain` — prevents cookie tossing from subdomains.
- `SameSite=Lax` is enough for normal navigation flows; do not use `None` unless truly cross-site.
- **Never** store session tokens in `localStorage`/`sessionStorage`. XSS will steal them.
- `HttpOnly` means JavaScript cannot read the token; all fetches use `credentials: 'include'`.

---

## 4. Password & Login

```ts
const hash = await Bun.password.hash(password, { algorithm: 'argon2id', memoryCost: 19456, timeCost: 2 })
const ok = await Bun.password.verify(password, hash) // timing-safe inside Bun
```

- Use **argon2id** (or bcrypt cost ≥ 12). Do not use MD5/SHA-1/plain SHA-256 for passwords.
- **Anti-enumeration**: the login error message is always "Email or password incorrect", never "email not registered".
- **Rate limit** per IP + per account (e.g. 5 failures / 15 minutes, then backoff), and log failed attempts.
- Never log passwords, tokens, or hashes. Never send passwords to analytics/error trackers.
- Password reset: single-use random token, hashed in the DB, expiry 15–60 minutes, rotate all sessions after success.
- Verify email before sensitive access; do not leak whether an email is registered through the "forgot password" endpoint (always return neutral).

---

## 5. RBAC: Permission, Not Just Role Strings

A role is a group of permissions. Handlers check **permission**, not the role name, so a new role does not require edits in dozens of places.

```ts
export const PERMISSIONS = [
  'product:read', 'product:write', 'order:read', 'order:refund',
  'member:invite', 'member:role', 'billing:manage', 'settings:write',
] as const
export type Permission = typeof PERMISSIONS[number]

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner:  PERMISSIONS,
  admin:  PERMISSIONS.filter(p => !p.startsWith('billing:') && p !== 'member:role'),
  staff:  ['product:read', 'product:write', 'order:read'],
  viewer: ['product:read', 'order:read'],
}
```

```ts
// ctx is built from the validated session, not from client input
type Ctx = { userId: string; tenantId: string; role: Role; permissions: Set<Permission> }

export function requirePermission(ctx: Ctx, permission: Permission): void {
  if (!ctx.permissions.has(permission)) throw new HttpError(403, 'FORBIDDEN')
}
```

Rules:
- **Default deny.** No permission means denied; never "allow because the role is unknown".
- Check on **every mutating handler**, not just by hiding buttons in the UI. UI hiding is not authorization.
- Take `tenantId` from `ctx`, then it **must** be used in `WHERE`. See anti-IDOR in [Security](./security-compliance.md).
- For user-owned resources (not tenant-owned), check `resource.userId === ctx.userId`.
- **Step-up auth** (re-enter password/OTP) for sensitive actions: change email, delete tenant, change payout account, create API token.
- Role changes must not allow privilege self-escalation (anti self-escalation); only an owner may change an owner.

---

## 6. CSRF & Browser Headers

- `SameSite=Lax` + **`Origin`/`Referer` validation** on all `POST`/`PUT`/`PATCH`/`DELETE`.
- If cross-site is required, use a double-submit token (non-HttpOnly cookie + `X-CSRF-Token` header) compared timing-safe.
- Set a `Content-Security-Policy` that restricts `script-src` (no `unsafe-inline` if possible), `frame-ancestors 'none'`.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- Do not allow CORS `*` for credential-bearing endpoints.

---

## 7. API Tokens

For server-to-server integrations:

- Format `sk_live_<random>`; show it **once** at creation, store only the hash.
- Store `scopes`, `expiresAt`, `lastUsedAt`; update `lastUsedAt` in a throttled manner.
- Verify with a hash lookup (not `includes()`), then check scope + tenant.
- Provide rotation and revocation; a revoked token is immediately invalid.
- Never put API tokens in URL query strings (leaks into logs/referrers).

---

## 8. OAuth / Social Login

- Must use a random **`state`** (stored in cookie/session) + **PKCE** (`code_challenge`/`code_verifier`).
- Validate `redirect_uri` against an absolute allowlist; open redirect is forbidden.
- Map accounts by `provider + providerAccountId`, not raw email (email may be unverified).
- If the provider email collides with a local account, require verification; never auto-merge.

---

## 9. Auth Audit & Monitoring

Record as structured events (no sensitive PII):

- successful/failed login, logout, password reset, email verification;
- creation/revocation of sessions and API tokens;
- role changes, member invitations, tenant deletion;
- repeated denied access (403) from a single actor/IP.

Alert when: a spike in failed logins, a login from a new country for an admin account, or many tenant-boundary 403s in a short window.

---

## 10. Multi-Actor & Supporting Surfaces

A feature is not finished on the end-user side. Every action one actor can perform must have a paired surface for another actor who monitors, approves, or recovers it.

### A. Required actor map

| Actor | Minimum need |
| :--- | :--- |
| **End-user** | Primary actions, status, history, cancel/refund, data export & deletion |
| **Admin / operator** | List & detail, filters, approve/reject, override with reason, controlled impersonation |
| **Support** | Search users/orders, view errors & requestId, retry jobs/webhooks, resend email, no secret access |
| **System / worker** | Scheduled jobs, reconciliation, cleanup, failure notifications to admin |

### B. Feature symmetry (User ↔ Admin)

| If the user can... | Admin must be able to... |
| :--- | :--- |
| Create orders | View, search, cancel, and flag problematic orders |
| Request a refund | Approve/reject with a reason, view the decision trail |
| Change profile/address | View changes, restrict fields, and correct via audit |
| Invite members | Revoke invitations, change roles, view onboarding status |
| Delete account | Process the request, export data, and verify cleanup |

Admin is not just CRUD UI: every override must be **permission-gated**, state a reason, and enter the audit trail. Do not build admin endpoints looser than user endpoints (mass assignment, missing tenant guard).

### C. Supporting features that are often forgotten

- **Profile & preferences**: change name, email, password, language, notifications; re-verify email on change.
- **Invitations & onboarding**: single-use + expiring invite token, allowed role ceiling, status (pending/accepted/revoked), controlled resend.
- **RBAC**: granular permission + default deny ([§5](#5-rbac-permission-not-just-role-strings)), not scattered `role === 'admin'`.
- **Audit trail**: who, what, when, from where, `requestId`, before/after values for sensitive changes; append-only and not editable by actors.
- **Account/data deletion**: an explicit flow, not a button that deletes the user row and leaves orphaned data.

### D. Account & data deletion (without FK)

Safe order:

```text
request → identity verification → grace period (soft delete)
        → revoke all sessions/tokens → cleanup job (storage, queue, webhook, relations)
        → anonymize PII / hard delete per policy → audit + evidence
```

- Soft delete first (`deletedAt`) so accidental deletion is recoverable; hard delete only for privacy/legal obligations with a runbook.
- Because there is no FK, child cleanup is done **explicitly** in the application layer: list descendant entities per domain, storage files, webhook subscriptions, pending jobs, tokens, and search indexes.
- The cleanup job must be idempotent, have retry + dead letter, and record the number of rows/files deleted.
- Include a data export before deletion when promised; do not delete security audit logs that must be retained.

---

## 11. Checklist

- [ ] `tenantId`/`userId` always come from the validated session, not from body/query/header.
- [ ] Sessions are opaque, hashed in the DB, cookie `__Host-` + `HttpOnly` + `Secure` + `SameSite=Lax`.
- [ ] Session rotation on login, privilege change, and after step-up.
- [ ] Passwords argon2id/bcrypt ≥12; anti-enumeration login errors; rate limiting active.
- [ ] Authorization uses permission + default deny; checked in handlers, not just the UI.
- [ ] Sensitive actions require step-up auth; anti self-escalation for roles.
- [ ] CSRF: `SameSite` + Origin check, or double-submit token.
- [ ] API tokens hashed, scoped, revocable, never in the URL.
- [ ] OAuth uses `state` + PKCE + redirect allowlist.
- [ ] All important auth events enter the audit log + alerts.
- [ ] Every end-user action has a paired admin/operator surface (view, approve, override with reason).
- [ ] Invitations & onboarding have status, expiry, and a revoke path; invited roles are capped.
- [ ] Audit trail records actor, action, before/after values, `requestId`, and cannot be edited.
- [ ] Account/data deletion has a grace period, session revocation, explicit cleanup without FK, and audit evidence.
