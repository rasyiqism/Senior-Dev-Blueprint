#!/usr/bin/env bun
/**
 * No-Foreign-Key Schema Checker.
 *
 * Menegakkan: tidak ada FK di database (Drizzle maupun SQL), kolom relasi
 * wajib punya index eksplisit. Integritas dijaga di application layer.
 *
 *   bun run db:check
 *   bun run db:check --json
 *   bun run db:check --strict        # warning index ikut menggagalkan
 *   bun run db:check --include src,migrations
 */
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const has = (name: string): boolean => args.includes(name)
const valueAfter = (name: string): string | undefined => {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : undefined
}

if (has('--help') || has('-h')) {
  console.log(`No-Foreign-Key Schema Checker

  --include <csv>   direktori yang dipindai (default: src,migrations,drizzle)
  --json            output mesin
  --strict          warning index ikut dianggap error
`)
  process.exit(0)
}

const jsonMode = has('--json')
const strict = has('--strict')
const include = (valueAfter('--include') ?? 'src,migrations,drizzle')
  .split(',')
  .map((part) => part.trim())
  .filter(Boolean)

const errors: string[] = []
const warnings: string[] = []
const scanned: string[] = []

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.next', '.output', '.nuxt', '.svelte-kit', 'vendor'])
const EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.sql'])

const FK_PATTERNS: Array<{ regex: RegExp; label: string }> = [
  { regex: /\.references\s*\(/g, label: 'Drizzle .references()' },
  { regex: /^\s*references\s*:/gm, label: 'Drizzle references field' },
  { regex: /\bforeignKey\s*\(/g, label: 'Drizzle foreignKey()' },
  { regex: /\bforeignKey\s*:/g, label: 'Drizzle foreignKey field' },
  { regex: /\bFOREIGN\s+KEY\b/gi, label: 'SQL FOREIGN KEY' },
  { regex: /\bREFERENCES\s+[A-Za-z_][A-Za-z0-9_."]*/gi, label: 'SQL REFERENCES' },
  { regex: /\bON\s+DELETE\s+(?:CASCADE|SET\s+NULL|SET\s+DEFAULT|RESTRICT|NO\s+ACTION)\b/gi, label: 'SQL ON DELETE action' },
  { regex: /\.onDelete\s*\(/g, label: 'Drizzle .onDelete()' },
  { regex: /\.onUpdate\s*\(/g, label: 'Drizzle .onUpdate()' },
  { regex: /\bonDelete\s*:/g, label: 'Drizzle onDelete option' },
  { regex: /\bonUpdate\s*:/g, label: 'Drizzle onUpdate option' },
]

const COMMENT = /^\s*(?:\/\/|--|\/\*|\*)/

/**
 * Buang komentar sebelum pemindaian: pola FK mudah muncul di dokumentasi kode
 * (mis. "tanpa .references()"), dan itu bukan pelanggaran. Baris dipertahankan
 * agar nomor baris pada laporan tetap menunjuk sumber aslinya.
 */
const stripComments = (text: string): string =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' '))
    .split(/\r?\n/)
    .map((line) => line.replace(/(^|[^:'"`])(\/\/|--).*$/, '$1'))
    .join('\n')

function collect(dir: string): void {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.github') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collect(full)
      continue
    }
    if (EXT.has(path.extname(entry.name))) scanned.push(full)
  }
}

for (const dir of include) collect(dir)

const isSql = (file: string): boolean => file.endsWith('.sql')

for (const file of scanned) {
  const rel = path.relative(process.cwd(), file).split(path.sep).join('/')
  const source = fs.readFileSync(file, 'utf-8')
  const rawLines = source.split(/\r?\n/)
  const lines = stripComments(source).split(/\r?\n/)

  lines.forEach((line, index) => {
    if (COMMENT.test(line)) return
    const labels: string[] = []
    for (const pattern of FK_PATTERNS) {
      pattern.regex.lastIndex = 0
      if (pattern.regex.test(line)) labels.push(pattern.label)
    }
    if (labels.length > 0) {
      fail(`${rel}:${index + 1}: ${labels.join(', ')} — ${(rawLines[index] ?? line).trim().slice(0, 110)}`)
    }
  })

  // Heuristic: kolom relasi (*Id / *_id) wajib punya index eksplisit.
  if (isSql(file)) {
    const ids = new Set<string>()
    for (const line of lines) {
      const match = line.match(/^\s*["`]?([a-z][a-z0-9_]*_id)["`]?\s+(?:uuid|text|char|varchar|bigint|integer|serial)/i)
      if (match) ids.add(match[1].toLowerCase())
    }
    if (ids.size > 0) {
      const indexes = lines.filter((line) => /CREATE\s+(?:UNIQUE\s+)?INDEX/i.test(line)).join('\n').toLowerCase()
      for (const column of ids) {
        if (!indexes.includes(column)) warn(`${rel}: kolom relasi "${column}" tanpa CREATE INDEX eksplisit.`)
      }
    }
  } else {
    const ids = new Map<string, number>()
    lines.forEach((line, index) => {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(?:text|uuid|integer|bigint|serial|varchar|numeric)\s*\(\s*['"]([^'"]+)['"]/)
      if (!match) return
      const identifier = match[1]
      const column = match[2]
      if (/Id$/.test(identifier) || /_id$/.test(column)) ids.set(identifier, index + 1)
    })
    if (ids.size > 0) {
      const text = lines.join('\n')
      for (const [identifier, lineNo] of ids) {
        const referenced = new RegExp(`table\\.${identifier}\\b`).test(text) || new RegExp(`\\b${identifier}\\b`).test(text.match(/\.on\([^)]*\)/g)?.join(' ') ?? '')
        if (!referenced) warn(`${rel}:${lineNo}: kolom relasi "${identifier}" tanpa index eksplisit (index(...).on(table.${identifier})).`)
      }
    }
  }
}

// ---------------------------------------------------------------- report
function fail(message: string): void {
  errors.push(message)
}

function warn(message: string): void {
  warnings.push(message)
}

const summary = {
  files: scanned.length,
  errors: errors.length,
  warnings: warnings.length,
}

if (jsonMode) {
  console.log(JSON.stringify({ ok: errors.length === 0, ...summary, errors, warnings }, null, 2))
} else {
  console.log('🗄️  No-Foreign-Key Schema Check\n')
  console.log(`File dipindai : ${summary.files}`)
  if (warnings.length > 0) {
    console.log('\n⚠️  Peringatan:')
    for (const warning of warnings.slice(0, 40)) console.log(`  ! ${warning}`)
    if (warnings.length > 40) console.log(`  ! ...dan ${warnings.length - 40} lainnya.`)
  }
  if (errors.length > 0) {
    console.log('\n❌ Error:')
    for (const error of errors.slice(0, 40)) console.log(`  ✗ ${error}`)
    if (errors.length > 40) console.log(`  ✗ ...dan ${errors.length - 40} lainnya.`)
    console.log('\nHapus FK; gunakan kolom biasa + index + transaksi aplikasi. Lihat references/architecture-patterns.md §F')
  } else {
    console.log('\n✅ Tidak ada foreign key. Integritas dijaga di application layer.')
  }
}

process.exit(errors.length > 0 || (strict && warnings.length > 0) ? 1 : 0)
