import { describe, expect, test } from 'bun:test'
import { createInMemoryCache } from './inMemoryCache'

describe('InMemoryCache', () => {
  test('serves a fresh value without recomputing', async () => {
    const cache = createInMemoryCache<number>({ cleanupIntervalMs: 60_000 })
    cache.set('answer', 42, 60_000)

    let calls = 0
    const value = await cache.getOrCompute('answer', async () => {
      calls += 1
      return 0
    })

    expect(value).toBe(42)
    expect(calls).toBe(0)
  })

  test('coalesces concurrent misses into one computation', async () => {
    const cache = createInMemoryCache<number>({ cleanupIntervalMs: 60_000 })
    let calls = 0
    let release!: (value: number) => void
    const gate = new Promise<number>((resolve) => {
      release = resolve
    })

    const compute = () => {
      calls += 1
      return gate
    }

    const first = cache.getOrCompute('hot-key', compute)
    const second = cache.getOrCompute('hot-key', compute)
    release(7)

    expect(await first).toBe(7)
    expect(await second).toBe(7)
    expect(calls).toBe(1)
  })
})
