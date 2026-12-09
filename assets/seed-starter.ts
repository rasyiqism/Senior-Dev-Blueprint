/**
 * Seed-First Data Law — starter implementation.
 *
 * Copy to `src/server/db/seed.ts` (init-project.sh does this automatically).
 *
 * Hukum:
 *  - Semua data demo HANYA hidup di sini, bukan di komponen/route.
 *  - Deterministik: ID, waktu, dan nilai tetap.
 *  - Idempoten: upsert, aman dijalankan berkali-kali.
 *  - Menolak produksi untuk data demo (butuh dua gerbang eksplisit).
 *  - Satu transaksi: gagal di tengah = tidak ada data setengah jadi.
 *
 * Pemakaian:
 *   bun run db:seed            # isi data demo (non-production)
 *   bun run db:seed --reset    # hapus lalu isi ulang (non-production)
 *   bun run db:seed:reference  # hanya reference data, boleh di production
 */
import { eq } from 'drizzle-orm'
import { db, users, orders } from './schema'

export const SEED_VERSION = 1

/** Waktu tetap agar output stabil di semua mesin. */
export const SEED_NOW = new Date('2026-01-01T00:00:00+07:00')

/** ID tetap dan mudah dibaca — bukan UUID acak. */
const IDS = {
  owner: 'usr_seed_owner',
  staff: 'usr_seed_staff',
  orderPaid: 'ord_seed_paid',
  orderPending: 'ord_seed_pending',
} as const

const SEED_USERS = [
  { id: IDS.owner, email: 'owner@seed.local', name: 'Owner Seed', role: 'admin' },
  { id: IDS.staff, email: 'staff@seed.local', name: 'Staff Seed', role: 'user' },
] as const

const SEED_ORDERS = [
  {
    id: IDS.orderPaid,
    userId: IDS.owner,
    totalAmount: 150_000,
    status: 'PAID',
    paidAt: SEED_NOW,
  },
  {
    id: IDS.orderPending,
    userId: IDS.staff,
    totalAmount: 75_000,
    status: 'PENDING',
    paidAt: null,
  },
] as const

type SeedMode = 'demo' | 'reference'
type SeedOptions = { reset?: boolean; force?: boolean }

function isProduction(): boolean {
  return process.env.NODE_ENV === 'production'
}

/**
 * Dua gerbang untuk produksi: flag CLI (`--force`) DAN env eksplisit.
 * Data demo tetap dilarang di produksi, bahkan dengan kedua gerbang.
 */
function assertSeedAllowed(mode: SeedMode, opts: SeedOptions): void {
  if (!isProduction()) return
  if (mode === 'reference') return
  if (opts.force && process.env.SEED_ALLOW_PRODUCTION === 'true') {
    throw new Error(
      'Data demo tidak boleh di-seed ke production. Gunakan mode reference untuk role/plan/pajak.',
    )
  }
  throw new Error(
    'Menolak seed demo di production. Set NODE_ENV≠production, atau jalankan seed:reference.',
  )
}

function assertResetAllowed(reset: boolean): void {
  if (reset && isProduction()) {
    throw new Error('--reset dilarang di production. Hapus data secara eksplisit lewat prosedur aman.')
  }
}

async function resetDemoData(): Promise<void> {
  // Urutan: anak dulu, induk kemudian (meski tanpa FK, tetap rapi).
  for (const order of SEED_ORDERS) {
    await db.delete(orders).where(eq(orders.id, order.id))
  }
  for (const user of SEED_USERS) {
    await db.delete(users).where(eq(users.id, user.id))
  }
}

export async function seedDemo(opts: SeedOptions = {}): Promise<void> {
  assertSeedAllowed('demo', opts)
  assertResetAllowed(Boolean(opts.reset))

  if (opts.reset) {
    await resetDemoData()
    console.log('[seed] demo data direset')
  }

  await db.transaction(async (tx) => {
    for (const user of SEED_USERS) {
      await tx
        .insert(users)
        .values({ ...user, createdAt: SEED_NOW, updatedAt: SEED_NOW })
        .onConflictDoUpdate({
          target: users.id,
          set: { name: user.name, role: user.role, updatedAt: SEED_NOW },
        })
    }

    for (const order of SEED_ORDERS) {
      await tx
        .insert(orders)
        .values({ ...order, createdAt: SEED_NOW, updatedAt: SEED_NOW })
        .onConflictDoUpdate({
          target: orders.id,
          set: {
            totalAmount: order.totalAmount,
            status: order.status,
            paidAt: order.paidAt,
            updatedAt: SEED_NOW,
          },
        })
    }
  })

  console.log(
    `[seed] v${SEED_VERSION} selesai: ${SEED_USERS.length} users, ${SEED_ORDERS.length} orders`,
  )
}

/**
 * Reference data (role, permission, plan, pajak, provinsi) boleh masuk production.
 * Tetap idempoten dan berversi. Jangan masukkan user/order/testimoni di sini.
 */
export async function seedReference(): Promise<void> {
  // Contoh: await db.insert(plans).values(REFERENCE_PLANS).onConflictDoNothing()
  console.log(`[seed] v${SEED_VERSION} reference data (idempoten) selesai`)
}

if (import.meta.main) {
  const reset = process.argv.includes('--reset')
  const force = process.argv.includes('--force')
  const referenceOnly = process.argv.includes('--reference')

  seedReference()
    .then(() => (referenceOnly ? undefined : seedDemo({ reset, force })))
    .catch((error) => {
      console.error('[seed] gagal:', error)
      process.exit(1)
    })
}
