/**
 * Seed-First Data Law — starter implementation.
 *
 * Copy to `src/server/db/seed.ts` (init-project.sh does this automatically).
 *
 * Rules:
 *  - All demo data lives ONLY here, not in components/routes.
 *  - Deterministic: IDs, timestamps, and values are fixed.
 *  - Idempotent: upsert, safe to run multiple times.
 *  - Rejects production for demo data (requires two explicit gates).
 *  - One transaction: a mid-run failure leaves no half-written data.
 *
 * Usage:
 *   bun run db:seed            # fill demo data (non-production)
 *   bun run db:seed --reset    # delete then refill (non-production)
 *   bun run db:seed:reference  # reference data only, allowed in production
 */
import { eq } from 'drizzle-orm'
import { db, users, orders } from './schema'

export const SEED_VERSION = 1

/** Fixed timestamp so output is stable across machines. */
export const SEED_NOW = new Date('2026-01-01T00:00:00+07:00')

/** Fixed, readable IDs — not random UUIDs. */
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
 * Two gates for production: CLI flag (`--force`) AND an explicit env var.
 * Demo data remains forbidden in production, even with both gates.
 */
function assertSeedAllowed(mode: SeedMode, opts: SeedOptions): void {
  if (!isProduction()) return
  if (mode === 'reference') return
  if (opts.force && process.env.SEED_ALLOW_PRODUCTION === 'true') {
    throw new Error(
      'Demo data must not be seeded into production. Use reference mode for roles/plans/taxes.',
    )
  }
  throw new Error(
    'Refusing to seed demo data in production. Set NODE_ENV!=production, or run seed:reference.',
  )
}

function assertResetAllowed(reset: boolean): void {
  if (reset && isProduction()) {
    throw new Error('--reset is forbidden in production. Delete data explicitly through a safe procedure.')
  }
}

async function resetDemoData(): Promise<void> {
  // Order: children first, then parents (keeps things tidy even without FKs).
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
    console.log('[seed] demo data reset')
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
    `[seed] v${SEED_VERSION} done: ${SEED_USERS.length} users, ${SEED_ORDERS.length} orders`,
  )
}

/**
 * Reference data (roles, permissions, plans, taxes, provinces) may be seeded in production.
 * Still idempotent and versioned. Do not put users/orders/testimonials here.
 */
export async function seedReference(): Promise<void> {
  // Example: await db.insert(plans).values(REFERENCE_PLANS).onConflictDoNothing()
  console.log(`[seed] v${SEED_VERSION} reference data (idempotent) done`)
}

if (import.meta.main) {
  const reset = process.argv.includes('--reset')
  const force = process.argv.includes('--force')
  const referenceOnly = process.argv.includes('--reference')

  seedReference()
    .then(() => (referenceOnly ? undefined : seedDemo({ reset, force })))
    .catch((error) => {
      console.error('[seed] failed:', error)
      process.exit(1)
    })
}
