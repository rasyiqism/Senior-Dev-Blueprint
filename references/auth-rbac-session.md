# Rasyiqi Auth, RBAC & Session Specification

Identitas adalah fondasi keamanan. Hukum pertama: **identitas dan tenant selalu berasal dari sesi server, tidak pernah dari body, query, atau header yang dikirim klien.** Dokumen ini melengkapi [Security & Compliance](./security-compliance.md) (anti-IDOR, token isolation) dan [Architecture Patterns](./architecture-patterns.md) (transaksi & konkurensi).

---

## 1. Model Identitas

Pisahkan **identitas global** dari **keanggotaan tenant**. Satu email bisa menjadi staff di toko A dan owner di toko B.

```text
users          id, email (citext), passwordHash, emailVerifiedAt, createdAt
memberships    id, userId, tenantId, role, status, createdAt   -- unique(userId, tenantId)
sessions       id, userId, tokenHash, activeTenantId, expiresAt, idleExpiresAt,
               createdAt, lastSeenAt, ipHash, userAgentHash, revokedAt
api_tokens     id, userId, tenantId, name, tokenHash, scopes, expiresAt, lastUsedAt, revokedAt
audit_events   id, tenantId, actorUserId, action, targetType, targetId, ipHash, meta, createdAt
```

Aturan:
- `memberships` adalah satu-satunya sumber `tenantId` + `role` aktif.
- `activeTenantId` di sesi harus divalidasi ulang terhadap `memberships` setiap request (keanggotaan bisa dicabut).
- Jangan menyimpan role di cookie/JWT yang tidak bisa dicabut; role yang berubah harus langsung berlaku.

---

## 2. Sesi: Opaque Token, Bukan JWT untuk Sesi Login

Untuk sesi browser, gunakan **opaque random token** yang di-hash di database. JWT bagus untuk service-to-service, buruk untuk logout instan dan pencabutan.

```ts
// issue: 32 byte acak, simpan HANYA hash-nya
const raw = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
const tokenHash = new Bun.CryptoHasher('sha256').update(raw).digest('hex')
await db.insert(sessions).values({
  userId, activeTenantId, tokenHash,
  expiresAt: new Date(Date.now() + 30 * 864e5),      // absolut 30 hari
  idleExpiresAt: new Date(Date.now() + 7 * 864e5),   // idle 7 hari
})
// set cookie: __Host-sid (lihat §3)
```

```ts
// verify: hash -> lookup -> cek 3 hal
const tokenHash = new Bun.CryptoHasher('sha256').update(raw).digest('hex')
const [s] = await db.select().from(sessions).where(
  and(eq(sessions.tokenHash, tokenHash), isNull(sessions.revokedAt))
)
if (!s || s.expiresAt < now() || s.idleExpiresAt < now()) return null
```

Aturan sesi:
- **Rotasi** token saat login, saat role/tenant berubah, dan setelah step-up auth. Hapus sesi lama.
- **Idle expiry** diperpanjang maksimal sekali per beberapa menit (hindari write tiap request).
- **Revoke semua sesi** saat ganti password, email berubah, atau akun dinonaktifkan.
- Batasi jumlah sesi aktif per user (mis. 10) dan sediakan "keluar dari semua perangkat".

---

## 3. Cookie Browser

```ts
setCookie(headers, '__Host-sid', raw, {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
})
```

- Prefix `__Host-` mewajibkan `Secure`, `Path=/`, dan tanpa `Domain` — mencegah cookie tossing dari subdomain.
- `SameSite=Lax` cukup untuk alur navigasi biasa; jangan `None` kecuali benar-benar cross-site.
- **Jangan pernah** menyimpan token sesi di `localStorage`/`sessionStorage`. XSS akan mencurinya.
- `HttpOnly` berarti JavaScript tidak bisa membaca token; semua fetch memakai `credentials: 'include'`.

---

## 4. Password & Login

```ts
const hash = await Bun.password.hash(password, { algorithm: 'argon2id', memoryCost: 19456, timeCost: 2 })
const ok = await Bun.password.verify(password, hash) // timing-safe di dalam Bun
```

- Gunakan **argon2id** (atau bcrypt cost ≥ 12). Dilarang MD5/SHA-1/SHA-256 polos untuk password.
- **Anti-enumerasi**: pesan error login selalu "Email atau password salah", bukan "email tidak terdaftar".
- **Rate limit** per IP + per akun (mis. 5 gagal / 15 menit, lalu backoff), dan log percobaan gagal.
- Jangan log password, token, atau hash. Jangan kirim password ke analytics/error tracker.
- Reset password: token acak sekali pakai, hash di DB, expiry 15–60 menit, rotasi semua sesi setelah berhasil.
- Verifikasi email sebelum akses sensitif; jangan bocorkan apakah email terdaftar lewat endpoint "lupa password" (selalu balas netral).

---

## 5. RBAC: Permission, Bukan Sekadar Role String

Role adalah grup permission. Handler memeriksa **permission**, bukan nama role, agar role baru tidak memerlukan edit di puluhan tempat.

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
// ctx dibangun dari sesi tervalidasi, bukan dari input klien
type Ctx = { userId: string; tenantId: string; role: Role; permissions: Set<Permission> }

export function requirePermission(ctx: Ctx, permission: Permission): void {
  if (!ctx.permissions.has(permission)) throw new HttpError(403, 'FORBIDDEN')
}
```

Aturan:
- **Default deny.** Tidak ada permission berarti ditolak; jangan pernah "allow karena role tidak dikenal".
- Cek di **setiap handler mutasi**, bukan hanya menyembunyikan tombol di UI. UI hiding bukan otorisasi.
- `tenantId` diambil dari `ctx`, lalu **wajib** dipakai di `WHERE`. Lihat anti-IDOR di [Security](./security-compliance.md).
- Untuk resource milik user (bukan tenant), cek `resource.userId === ctx.userId`.
- **Step-up auth** (password/OTP ulang) untuk aksi sensitif: ganti email, hapus tenant, ubah rekening payout, buat API token.
- Perubahan role tidak boleh menaikkan privilege sendiri (anti self-escalation); hanya owner yang boleh mengubah owner.

---

## 6. CSRF & Header Browser

- `SameSite=Lax` + **validasi `Origin`/`Referer`** pada semua `POST`/`PUT`/`PATCH`/`DELETE`.
- Jika butuh cross-site, gunakan double-submit token (cookie non-HttpOnly + header `X-CSRF-Token`) yang dibandingkan timing-safe.
- Set `Content-Security-Policy` yang membatasi `script-src` (tanpa `unsafe-inline` bila mungkin), `frame-ancestors 'none'`.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- Jangan izinkan CORS `*` untuk endpoint ber-kredensial.

---

## 7. API Token

Untuk integrasi server-ke-server:

- Format `sk_live_<random>`; tampilkan **sekali** saat dibuat, simpan hanya hash.
- Simpan `scopes`, `expiresAt`, `lastUsedAt`; update `lastUsedAt` secara throttled.
- Verifikasi dengan lookup hash (bukan `includes()`), lalu cek scope + tenant.
- Sediakan rotasi dan revoke; token yang di-revoke langsung tidak berlaku.
- Jangan pernah menaruh API token di URL query (bocor ke log/referrer).

---

## 8. OAuth / Social Login

- Wajib **`state`** acak (disimpan di cookie/sesi) + **PKCE** (`code_challenge`/`code_verifier`).
- Validasi `redirect_uri` terhadap allowlist absolut; dilarang open redirect.
- Petakan akun berdasarkan `provider + providerAccountId`, bukan email mentah (email bisa tidak terverifikasi).
- Jika email dari provider bentrok dengan akun lokal, minta verifikasi, jangan auto-merge.

---

## 9. Audit & Monitoring Auth

Catat sebagai event terstruktur (tanpa PII sensitif):

- login sukses/gagal, logout, reset password, verifikasi email;
- pembuatan/pencabutan sesi dan API token;
- perubahan role, undangan anggota, penghapusan tenant;
- akses ditolak (403) berulang dari satu aktor/IP.

Alert bila: lonjakan login gagal, login dari negara baru untuk akun admin, atau banyak 403 tenant-boundary dalam waktu singkat.

---

## 10. Multi-Actor & Supporting Surfaces

Fitur tidak selesai di sisi end-user. Setiap aksi yang bisa dilakukan satu aktor harus punya pasangan permukaan untuk aktor lain yang mengawasi, menyetujui, atau memulihkannya.

### A. Peta aktor wajib

| Aktor | Kebutuhan minimum |
| :--- | :--- |
| **End-user** | Aksi utama, status, riwayat, pembatalan/refund, ekspor & hapus data |
| **Admin / operator** | Daftar & detail, filter, approve/reject, override dengan alasan, impersonate terkontrol |
| **Support** | Cari user/order, lihat error & requestId, retry job/webhook, kirim ulang email, tanpa akses secret |
| **System / worker** | Job terjadwal, rekonsiliasi, cleanup, notifikasi kegagalan ke admin |

### B. Simetri fitur (User ↔ Admin)

| Jika user bisa... | Admin wajib bisa... |
| :--- | :--- |
| Membuat order | Melihat, mencari, membatalkan, dan menandai order bermasalah |
| Mengajukan refund | Menyetujui/menolak dengan alasan, melihat jejak keputusan |
| Mengubah profil/alamat | Melihat perubahan, membatasi field, dan mengoreksi lewat audit |
| Mengundang anggota | Mencabut undangan, mengganti role, melihat status onboarding |
| Menghapus akun | Memproses permintaan, mengekspor data, dan memverifikasi cleanup |

Admin bukan sekadar UI CRUD: setiap override harus **permission-gated**, menyebut alasan, dan masuk audit trail. Jangan membuat endpoint admin yang lebih longgar dari endpoint user (mass assignment, tanpa tenant guard).

### C. Fitur pendukung yang sering terlupa

- **Profil & preferensi**: ubah nama, email, password, bahasa, notifikasi; verifikasi ulang email saat berubah.
- **Undangan & onboarding**: token undangan sekali pakai + kedaluwarsa, batas role yang bisa diundang, status (pending/accepted/revoked), kirim ulang terkontrol.
- **RBAC**: permission granular + default deny ([§5](#5-rbac-permission-bukan-sekadar-role-string)), bukan `role === 'admin'` tersebar.
- **Audit trail**: siapa, apa, kapan, dari mana, `requestId`, nilai sebelum/sesudah untuk perubahan sensitif; append-only dan tidak bisa diedit aktor.
- **Hapus akun/data**: alur eksplisit, bukan tombol yang menghapus baris user lalu meninggalkan data yatim.

### D. Account & data deletion (tanpa FK)

Urutan yang aman:

```text
permintaan → verifikasi identitas → masa tenggang (soft delete)
           → cabut semua sesi/token → job cleanup (storage, queue, webhook, relasi)
           → anonimisasi PII / hard delete sesuai kebijakan → audit + bukti
```

- Soft delete dulu (`deletedAt`) agar salah hapus bisa dipulihkan; hard delete hanya untuk kewajiban privasi/legal dengan runbook.
- Karena tidak ada FK, cleanup anak dilakukan **eksplisit** di application layer: daftar entitas turunan per domain, file di storage, langganan webhook, job pending, token, dan index pencarian.
- Job cleanup harus idempoten, punya retry + dead letter, dan mencatat jumlah baris/file yang dihapus.
- Sertakan ekspor data sebelum penghapusan bila dijanjikan; jangan menghapus audit log keamanan yang wajib disimpan.

---

## 11. Checklist

- [ ] `tenantId`/`userId` selalu dari sesi tervalidasi, bukan dari body/query/header.
- [ ] Sesi opaque, di-hash di DB, cookie `__Host-` + `HttpOnly` + `Secure` + `SameSite=Lax`.
- [ ] Rotasi sesi saat login, perubahan privilege, dan setelah step-up.
- [ ] Password argon2id/bcrypt ≥12; error login anti-enumerasi; rate limit aktif.
- [ ] Otorisasi memakai permission + default deny; dicek di handler, bukan hanya UI.
- [ ] Aksi sensitif memerlukan step-up auth; anti self-escalation role.
- [ ] CSRF: `SameSite` + cek Origin, atau double-submit token.
- [ ] API token di-hash, ber-scope, bisa di-revoke, tidak pernah di URL.
- [ ] OAuth memakai `state` + PKCE + allowlist redirect.
- [ ] Semua event auth penting masuk audit log + alert.
- [ ] Setiap aksi end-user punya pasangan permukaan admin/operator (lihat, setujui, override dengan alasan).
- [ ] Undangan & onboarding punya status, kedaluwarsa, dan jalur cabut; role undangan dibatasi.
- [ ] Audit trail mencatat aktor, aksi, nilai sebelum/sesudah, `requestId`, dan tidak bisa diedit.
- [ ] Hapus akun/data punya masa tenggang, pencabutan sesi, cleanup eksplisit tanpa FK, dan bukti audit.
