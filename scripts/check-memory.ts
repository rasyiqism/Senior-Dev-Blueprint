#!/usr/bin/env bun
/**
 * Validate a project's durable agent memory index.
 *
 * Usage:
 *   bun scripts/check-memory.ts [project-root] [--file <path>]
 *
 * Default target: <project-root>/docs/memory/index.json
 *
 * Rejects schema drift, duplicate facts, expired reviews, broken sources, and
 * secret-like values. A failed check is a blocked gate, not a warning.
 */
import fs from 'node:fs'
import path from 'node:path'

export interface MemoryEntry {
  id: string
  type: 'decision' | 'convention' | 'gotcha' | 'preference'
  scope: string
  statement: string
  source: string
  confidence: 'verified' | 'reported' | 'assumed'
  verified_at: string
  review_at: string
  owner: string
  status: 'active' | 'superseded' | 'expired'
  supersedes?: string[]
}

export interface MemoryFile {
  version: number
  updated: string
  entries: MemoryEntry[]
}

export interface MemoryCheckResult {
  errors: string[]
  warnings: string[]
  entries: number
}

const TYPES = new Set(['decision', 'convention', 'gotcha', 'preference'])
const CONFIDENCE = new Set(['verified', 'reported', 'assumed'])
const STATUS = new Set(['active', 'superseded', 'expired'])
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const ID_RE = /^MEM-\d{3,}$/

const SECRET_PATTERNS: Array<{ name: string; re: RegExp }> = [
  { name: 'private key', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Stripe live key', re: /\bsk_live_[0-9A-Za-z]{8,}\b/ },
  { name: 'GitHub token', re: /\bghp_[0-9A-Za-z]{20,}\b/ },
  { name: 'Slack token', re: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/ },
  { name: 'bearer token', re: /\bBearer\s+[A-Za-z0-9._~+/=-]{16,}/i },
  { name: 'database URL with password', re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^:\s/]+:[^@\s]+@/i },
  { name: 'JWT', re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./ },
  { name: 'password assignment', re: /\bpassword\s*[:=]\s*\S+/i },
]

function isValidDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

function isExternalSource(source: string): boolean {
  return /^(https?:\/\/|git:|commit:|mcp:)/i.test(source)
}

function sourceFile(source: string): string {
  return source.replace(/^adr:/i, '').split('#')[0].trim()
}

export function checkMemoryFile(
  root: string,
  filePath = path.join(root, 'docs/memory/index.json'),
  today = new Date().toISOString().slice(0, 10),
): MemoryCheckResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!fs.existsSync(filePath)) {
    return { errors: [`Memory index not found: ${filePath}`], warnings, entries: 0 }
  }

  let data: MemoryFile
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as MemoryFile
  } catch (error) {
    return {
      errors: [`Failed to parse ${filePath}: ${(error as Error).message}`],
      warnings,
      entries: 0,
    }
  }

  if (!data || typeof data !== 'object') {
    return { errors: ['Memory index must be a JSON object.'], warnings, entries: 0 }
  }
  if (data.version !== 1) errors.push(`Unsupported memory index version: ${String(data.version)}; expected 1.`)
  if (!data.updated || !isValidDate(String(data.updated))) {
    errors.push('"updated" must be an ISO date (YYYY-MM-DD).')
  }
  if (!Array.isArray(data.entries)) {
    errors.push('"entries" must be an array.')
    return { errors, warnings, entries: 0 }
  }

  const ids = new Set<string>()
  const statements = new Map<string, string>()

  for (const [index, raw] of data.entries.entries()) {
    const label = `entries[${index}]`
    if (!raw || typeof raw !== 'object') {
      errors.push(`${label} must be an object.`)
      continue
    }
    const entry = raw as Partial<MemoryEntry>
    const id = entry.id ?? label
    const fail = (message: string) => errors.push(`${id}: ${message}`)

    if (!entry.id || !ID_RE.test(entry.id)) fail('id must match MEM-NNN.')
    else if (ids.has(entry.id)) fail('duplicate id.')
    else ids.add(entry.id)

    if (!entry.type || !TYPES.has(entry.type)) fail('type must be decision, convention, gotcha, or preference.')
    if (!entry.scope || typeof entry.scope !== 'string' || entry.scope.trim().length < 3) {
      fail('scope is required (repo, module:<path>, package:<name>, or path:<path>).')
    }
    if (!entry.statement || typeof entry.statement !== 'string') {
      fail('statement is required.')
    } else if (entry.statement.length < 10 || entry.statement.length > 280) {
      fail('statement must be 10-280 characters.')
    } else if (/[\r\n]/.test(entry.statement)) {
      fail('statement must be a single line.')
    } else {
      const normalized = entry.statement.toLowerCase().replace(/\s+/g, ' ').trim()
      const previous = statements.get(normalized)
      if (previous) fail(`duplicate statement (same as ${previous}).`)
      else statements.set(normalized, entry.id ?? label)
    }

    if (!entry.source || typeof entry.source !== 'string' || entry.source.trim().length === 0) {
      fail('source is required.')
    } else if (!isExternalSource(entry.source)) {
      const rel = sourceFile(entry.source)
      if (!rel || !fs.existsSync(path.join(root, rel))) {
        fail(`source does not exist: ${entry.source}`)
      }
    }

    if (!entry.confidence || !CONFIDENCE.has(entry.confidence)) {
      fail('confidence must be verified, reported, or assumed.')
    }
    if (!entry.verified_at || !isValidDate(String(entry.verified_at))) {
      fail('verified_at must be an ISO date (YYYY-MM-DD).')
    }
    if (!entry.review_at || !isValidDate(String(entry.review_at))) {
      fail('review_at must be an ISO date (YYYY-MM-DD).')
    } else if (entry.status === 'active' && String(entry.review_at) < today) {
      fail(`review_at ${entry.review_at} has passed; verify, update, or expire the entry.`)
    }
    if (!entry.owner || typeof entry.owner !== 'string' || entry.owner.trim().length < 2) {
      fail('owner is required.')
    }
    if (!entry.status || !STATUS.has(entry.status)) {
      fail('status must be active, superseded, or expired.')
    }
    if (entry.supersedes !== undefined) {
      if (!Array.isArray(entry.supersedes)) fail('supersedes must be an array of MEM ids.')
      else {
        for (const old of entry.supersedes) {
          if (typeof old !== 'string' || !ID_RE.test(old)) fail(`supersedes contains an invalid id: ${String(old)}`)
          else if (old === entry.id) fail('an entry cannot supersede itself.')
        }
      }
    }

    if (entry.confidence === 'assumed' && entry.status === 'active') {
      warnings.push(`${id}: "assumed" entries should be verified quickly (max review window 30 days).`)
    }

    const serialized = JSON.stringify(raw)
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.re.test(serialized)) fail(`possible ${pattern.name} in memory entry; redact it.`)
    }
  }

  for (const entry of data.entries) {
    for (const old of entry?.supersedes ?? []) {
      if (!ids.has(old)) errors.push(`${entry.id}: supersedes missing entry ${old}.`)
    }
  }

  if (data.entries.length === 0) warnings.push('Memory index exists but has no entries. Delete it if the project has nothing durable to remember.')

  return { errors, warnings, entries: data.entries.length }
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  const fileIdx = args.indexOf('--file')
  const rootArg = args.find((arg, i) => !arg.startsWith('--') && i !== fileIdx + 1)
  const root = path.resolve(rootArg ?? '.')
  const filePath = fileIdx >= 0 ? path.resolve(args[fileIdx + 1]) : undefined
  const result = checkMemoryFile(root, filePath)

  for (const warning of result.warnings) console.warn(`⚠️  ${warning}`)
  if (result.errors.length > 0) {
    console.error(`❌ Memory check failed (${result.errors.length} error(s)):`)
    for (const error of result.errors) console.error(`  - ${error}`)
    process.exit(1)
  }
  console.log(`✅ Memory index valid: ${result.entries} entr${result.entries === 1 ? 'y' : 'ies'}.`)
}
