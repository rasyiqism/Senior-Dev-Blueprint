import { afterEach, describe, expect, test } from 'bun:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkMemoryFile, type MemoryEntry } from './check-memory.ts'

const roots: string[] = []

function makeRoot(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sdb-memory-'))
  roots.push(root)
  fs.writeFileSync(path.join(root, 'schema.ts'), 'export const table = {}\n')
  fs.mkdirSync(path.join(root, 'docs/memory'), { recursive: true })
  return root
}

function baseEntry(overrides: Partial<MemoryEntry> = {}): MemoryEntry {
  return {
    id: 'MEM-001',
    type: 'convention',
    scope: 'repo',
    statement: 'All money is stored as integer minor units.',
    source: 'schema.ts',
    confidence: 'verified',
    verified_at: '2026-12-13',
    review_at: '2027-03-13',
    owner: 'backend-lead',
    status: 'active',
    supersedes: [],
    ...overrides,
  }
}

function writeIndex(root: string, entries: MemoryEntry[], extra: Record<string, unknown> = {}) {
  const file = path.join(root, 'docs/memory/index.json')
  fs.writeFileSync(file, JSON.stringify({ version: 1, updated: '2026-12-13', entries, ...extra }, null, 2))
  return file
}

afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true })
})

describe('checkMemoryFile', () => {
  test('accepts a valid index', () => {
    const root = makeRoot()
    writeIndex(root, [baseEntry()])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors).toEqual([])
    expect(result.entries).toBe(1)
  })

  test('reports a missing index', () => {
    const root = makeRoot()
    const result = checkMemoryFile(root)
    expect(result.errors[0]).toContain('not found')
  })

  test('rejects duplicate ids and statements', () => {
    const root = makeRoot()
    writeIndex(root, [baseEntry(), baseEntry({ id: 'MEM-002' })])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors.join('\n')).toContain('duplicate statement')
  })

  test('rejects expired active entries', () => {
    const root = makeRoot()
    writeIndex(root, [baseEntry({ review_at: '2026-01-01' })])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors.join('\n')).toContain('has passed')
  })

  test('allows expired status to remain past review_at', () => {
    const root = makeRoot()
    writeIndex(root, [baseEntry({ review_at: '2026-01-01', status: 'expired' })])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors).toEqual([])
  })

  test('rejects a source that no longer exists', () => {
    const root = makeRoot()
    writeIndex(root, [baseEntry({ source: 'src/gone.ts' })])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors.join('\n')).toContain('source does not exist')
  })

  test('accepts external and adr-prefixed existing sources', () => {
    const root = makeRoot()
    fs.mkdirSync(path.join(root, 'docs/adr'), { recursive: true })
    fs.writeFileSync(path.join(root, 'docs/adr/0001-x.md'), '# ADR\n')
    writeIndex(root, [
      baseEntry({ id: 'MEM-001', source: 'adr:docs/adr/0001-x.md#decision' }),
      baseEntry({ id: 'MEM-002', statement: 'The API is versioned by header, not path.', source: 'https://example.com/docs' }),
    ])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors).toEqual([])
  })

  test('rejects secret-like values', () => {
    const root = makeRoot()
    writeIndex(root, [baseEntry({ statement: 'Production key is sk_live_1234567890abcdef and should be reused.' })])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors.join('\n')).toContain('Stripe live key')
  })

  test('rejects a supersedes reference to a missing id', () => {
    const root = makeRoot()
    writeIndex(root, [baseEntry({ supersedes: ['MEM-999'] })])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors.join('\n')).toContain('supersedes missing entry')
  })

  test('rejects invalid dates and types', () => {
    const root = makeRoot()
    writeIndex(root, [
      baseEntry({ verified_at: '13-12-2026', review_at: 'soon' }),
      baseEntry({ id: 'MEM-002', statement: 'A distinct valid statement for this test.', type: 'fact' as MemoryEntry['type'] }),
    ])
    const result = checkMemoryFile(root, undefined, '2026-12-13')
    expect(result.errors.join('\n')).toContain('verified_at')
    expect(result.errors.join('\n')).toContain('type must be')
  })
})
