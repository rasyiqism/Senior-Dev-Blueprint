#!/usr/bin/env bun
/**
 * Env Single-Source Checker.
 *
 * `config/env.manifest.json` adalah kontrak. File `.env*` hanyalah turunan.
 *
 *   bun run env:check              # validasi drift, key yatim, secret bocor
 *   bun run env:check --strict     # key tak terpakai di kode = error (cocok untuk CI)
 *   bun run env:fix                # isi key yang hilang di SEMUA file + regenerate .env.example
 *   bun run env:prune              # hapus key yang tidak ada di manifest
 *   bun run env:init               # buat file env + .gitignore dari manifest
 *   bun run env:check --json       # output mesin
 *
 * Exit 1 jika ada error (atau warning unused saat --strict).
 */
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'

type Scope = 'server' | 'client'

interface VarDef {
  key: string
  scope: Scope
  required?: string[]
  secret?: boolean
  default?: string
  example?: string
  devValue?: string
  allowUnused?: boolean
  description?: string
}

interface Manifest {
  version: number
  environments: string[]
  files: Record<string, string>
  vars: VarDef[]
}

const KEY_PATTERN = /^[A-Z][A-Z0-9_]*$/
const CLIENT_PREFIXES = ['VITE_', 'PUBLIC_']
const PLACEHOLDER = /^(changeme|change-me|todo|xxx+|secret|fill-me|<.*>)$/i

const args = process.argv.slice(2)
const has = (name: string): boolean => args.includes(name)
const valueAfter = (name: string): string | undefined => {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : undefined
}

if (has('--help') || has('-h')) {
  console.log(`Env Single-Source Checker

  --manifest <path>   default: config/env.manifest.json
  --json              output JSON untuk agen/CI
  --strict            key tak terpakai di kode dianggap error
  --fix               isi key hilang di semua file + regenerate .env.example
  --prune             hapus key yang tidak ada di manifest
  --init              buat file env & .gitignore dari manifest
`)
  process.exit(0)
}

const manifestPath = valueAfter('--manifest') ?? 'config/env.manifest.json'
const jsonMode = has('--json')
const strict = has('--strict')
const doFix = has('--fix')
const doPrune = has('--prune')
const doInit = has('--init')

const errors: string[] = []
const warnings: string[] = []
const unused: string[] = []
const changed: string[] = []

function fail(message: string): void {
  errors.push(message)
}

function warn(message: string): void {
  warnings.push(message)
}

function readText(file: string): string | null {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : null
}

function writeText(file: string, text: string): void {
  const previous = readText(file)
  if (previous === text) return
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
  changed.push(file)
}

function unquote(value: string): string {
  const trimmed = value.trim()
  if (trimmed.length >= 2) {
    const first = trimmed[0]
    const last = trimmed[trimmed.length - 1]
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return trimmed.slice(1, -1)
    }
  }
  return trimmed
}

interface ParsedEnv {
  entries: Map<string, string>
  duplicates: string[]
  lines: string[]
}

function parseEnv(text: string): ParsedEnv {
  const entries = new Map<string, string>()
  const duplicates: string[] = []
  const lines = text.split(/\r?\n/)
  for (const line of lines) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/)
    if (!match) continue
    const key = match[1]
    if (entries.has(key)) duplicates.push(key)
    entries.set(key, unquote(match[2]))
  }
  return { entries, duplicates, lines }
}

function randomSecret(): string {
  return randomBytes(32).toString('hex')
}

function valueFor(env: string, variable: VarDef): string {
  if (variable.secret) {
    if (env === 'local') return variable.devValue ?? randomSecret()
    if ((variable.required ?? []).includes(env)) return '<fill-me>'
    return ''
  }
  return variable.default ?? variable.example ?? ''
}

function exampleValue(variable: VarDef): string {
  if (variable.secret) return ''
  return variable.example ?? variable.default ?? ''
}

function renderExample(manifest: Manifest): string {
  const lines: string[] = [
    '# Env template — DIBANGKITKAN dari config/env.manifest.json.',
    '# Jangan edit manual. Ubah manifest lalu jalankan: bun run env:fix',
    '',
  ]
  for (const variable of manifest.vars) {
    if (variable.description) lines.push(`# ${variable.description}`)
    const required = variable.required?.length ? ` [required: ${variable.required.join(', ')}]` : ''
    lines.push(`# ${variable.key}${required}`)
    lines.push(`${variable.key}=${exampleValue(variable)}`)
    lines.push('')
  }
  return `${lines.join('\n').trimEnd()}\n`
}

function appendMissing(file: string, manifest: Manifest, env: string, existing: ParsedEnv): void {
  const lines = [...existing.lines]
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()
  for (const variable of manifest.vars) {
    if (existing.entries.has(variable.key)) continue
    lines.push(`${variable.key}=${valueFor(env, variable)}`)
  }
  writeText(file, `${lines.join('\n')}\n`)
}

function pruneFile(file: string, manifest: Manifest, existing: ParsedEnv): void {
  const known = new Set(manifest.vars.map((v) => v.key))
  const orphans = [...existing.entries.keys()].filter((key) => !known.has(key))
  if (orphans.length === 0) return
  const removed = new Set(orphans)
  const kept = existing.lines.filter((line) => {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/)
    return !match || !removed.has(match[1])
  })
  writeText(file, `${kept.join('\n').replace(/\n+$/, '')}\n`)
}

function ensureGitignore(): void {
  const file = '.gitignore'
  const current = readText(file) ?? ''
  const lines = current.split(/\r?\n/).map((line) => line.trim())
  const ignoresEnv = lines.some(
    (line) => line === '.env' || line === '/.env' || line === '.env*' || line === '.env.*' || line === '*.env',
  )
  const hasNegation = lines.includes('!.env.example')
  if (ignoresEnv && (hasNegation || !lines.some((l) => l === '.env*' || l === '.env.*'))) return
  const block = [
    '',
    '# env — rahasia tidak boleh masuk git',
    '.env',
    '.env.*',
    '!.env.example',
    '',
  ].join('\n')
  writeText(file, `${current.replace(/\n+$/, '')}${block}`)
}

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'coverage',
  '.next',
  '.output',
  '.nuxt',
  '.svelte-kit',
  'vendor',
])
const CODE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.vue', '.astro', '.svelte', '.sh', '.yml', '.yaml', '.toml'])

function collectCodeFiles(dir: string, acc: string[]): void {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.github') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collectCodeFiles(full, acc)
      continue
    }
    if (entry.name === 'Dockerfile' || entry.name.endsWith('.env')) continue
    if (CODE_EXT.has(path.extname(entry.name))) acc.push(full)
  }
}

function scanCode(manifest: Manifest, manifestFile: string): string {
  const files: string[] = []
  collectCodeFiles('.', files)
  const chunks: string[] = []
  for (const file of files) {
    if (path.resolve(file) === path.resolve(manifestFile)) continue
    if (path.basename(file).endsWith('.env')) continue
    chunks.push(fs.readFileSync(file, 'utf-8'))
  }
  const text = chunks.join('\n')
  const manifestKeys = new Set(manifest.vars.map((v) => v.key))

  for (const variable of manifest.vars) {
    if (variable.allowUnused) continue
    const used = new RegExp(`\\b${variable.key}\\b`).test(text)
    if (!used) unused.push(variable.key)
  }

  const reference = /(?:process\.env|Bun\.env|import\.meta\.env)(?:\.([A-Z][A-Z0-9_]*)|\[\s*['"]([A-Z][A-Z0-9_]*)['"]\s*\])/g
  const referenced = new Set<string>()
  for (const match of text.matchAll(reference)) {
    const key = match[1] ?? match[2]
    if (key) referenced.add(key)
  }
  for (const key of referenced) {
    if (!manifestKeys.has(key)) fail(`Kode memakai "${key}" tetapi tidak ada di manifest.`)
  }
  return `${manifestKeys.size} key, ${referenced.size} referensi kode`
}

// ---------------------------------------------------------------- load
if (!fs.existsSync(manifestPath)) {
  console.error(`❌ Manifest tidak ditemukan: ${manifestPath}\n   Buat dari templates, atau jalankan: bun scripts/env-check.ts --init`)
  process.exit(1)
}

let manifest: Manifest
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as Manifest
} catch (error) {
  console.error(`❌ Manifest bukan JSON valid: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}

const envNames = Array.isArray(manifest.environments) ? manifest.environments : []
const files = manifest.files ?? {}

if (!Array.isArray(manifest.vars) || manifest.vars.length === 0) fail('Manifest wajib punya "vars" berisi minimal satu variabel.')
if (envNames.length === 0) fail('Manifest wajib punya "environments" (mis. ["local","sandbox","production"]).')
if (typeof files.example !== 'string') fail('Manifest "files.example" wajib ada.')

const seenKeys = new Set<string>()
for (const [index, variable] of (manifest.vars ?? []).entries()) {
  const label = variable?.key ?? `vars[${index}]`
  if (!variable || typeof variable.key !== 'string') {
    fail(`${label}: "key" wajib berupa string.`)
    continue
  }
  if (!KEY_PATTERN.test(variable.key)) fail(`${label}: key harus UPPER_SNAKE_CASE.`)
  if (seenKeys.has(variable.key)) fail(`Key duplikat di manifest: ${variable.key}.`)
  seenKeys.add(variable.key)
  if (variable.scope !== 'server' && variable.scope !== 'client') {
    fail(`${label}: "scope" harus "server" atau "client".`)
  }
  const isClient = variable.scope === 'client'
  const prefixed = CLIENT_PREFIXES.some((prefix) => variable.key.startsWith(prefix))
  if (isClient && !prefixed) fail(`${label}: variabel client wajib berprefix VITE_ atau PUBLIC_.`)
  if (!isClient && prefixed) fail(`${label}: variabel server tidak boleh berprefix VITE_/PUBLIC_ (bocor ke bundle).`)
  if (isClient && variable.secret) fail(`${label}: variabel client tidak boleh secret.`)
  for (const env of variable.required ?? []) {
    if (!envNames.includes(env)) fail(`${label}: "required" memuat environment tak dikenal: ${env}.`)
  }
}

if (errors.length > 0) {
  report()
  process.exit(1)
}

// ---------------------------------------------------------------- mutations
if (doInit) {
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true })
  writeText(files.example, renderExample(manifest))
  const vars = manifest.vars
  for (const env of envNames) {
    const file = files[env]
    if (!file || fs.existsSync(file)) continue
    const lines = vars.map((variable) => `${variable.key}=${valueFor(env, variable)}`)
    writeText(file, `# ${env} — dibangkitkan dari ${manifestPath}\n${lines.join('\n')}\n`)
  }
  ensureGitignore()
}

if (doPrune) {
  for (const file of Object.values(files)) {
    const text = readText(file)
    if (text === null) continue
    pruneFile(file, manifest, parseEnv(text))
  }
}

if (doFix) {
  writeText(files.example, renderExample(manifest))
  for (const env of envNames) {
    const file = files[env]
    if (!file) continue
    const text = readText(file)
    if (text === null) {
      writeText(file, `${manifest.vars.map((v) => `${v.key}=${valueFor(env, v)}`).join('\n')}\n`)
      continue
    }
    appendMissing(file, manifest, env, parseEnv(text))
  }
}

// ---------------------------------------------------------------- checks
const exampleText = readText(files.example)

for (const env of envNames) {
  const file = files[env]
  if (!file) {
    fail(`Manifest tidak punya "files.${env}".`)
    continue
  }
  const text = readText(file)
  if (text === null) {
    warn(`File ${file} belum ada (jalankan --init atau --fix).`)
    continue
  }
  const parsed = parseEnv(text)
  for (const duplicate of parsed.duplicates) fail(`${file}: key duplikat "${duplicate}".`)
  for (const variable of manifest.vars) {
    if (!parsed.entries.has(variable.key)) {
      fail(`${file}: "${variable.key}" hilang (drift). Jalankan: bun run env:fix`)
      continue
    }
    const value = parsed.entries.get(variable.key) ?? ''
    if ((variable.required ?? []).includes(env) && value === '') {
      fail(`${file}: "${variable.key}" wajib untuk ${env} tetapi kosong.`)
    }
    if (value !== '' && PLACEHOLDER.test(value)) warn(`${file}: "${variable.key}" masih placeholder.`)
    else if (variable.secret && value !== '' && value.length < 16) {
      warn(`${file}: "${variable.key}" pendek (<16 karakter) untuk sebuah secret.`)
    }
  }
  const known = new Set(manifest.vars.map((v) => v.key))
  for (const key of parsed.entries.keys()) {
    if (!known.has(key)) fail(`${file}: "${key}" tidak ada di manifest (key mati). Jalankan: bun run env:prune`)
  }
}

if (exampleText === null) {
  fail(`${files.example} belum ada. Jalankan: bun run env:fix`)
} else {
  const parsed = parseEnv(exampleText)
  for (const duplicate of parsed.duplicates) fail(`${files.example}: key duplikat "${duplicate}".`)
  const known = new Set(manifest.vars.map((v) => v.key))
  for (const variable of manifest.vars) {
    if (!parsed.entries.has(variable.key)) fail(`${files.example}: "${variable.key}" hilang. Jalankan: bun run env:fix`)
  }
  for (const key of parsed.entries.keys()) {
    if (!known.has(key)) fail(`${files.example}: "${key}" tidak ada di manifest. Jalankan: bun run env:prune`)
  }
  for (const variable of manifest.vars) {
    const value = parsed.entries.get(variable.key) ?? ''
    if (variable.secret && value !== '') fail(`${files.example}: secret "${variable.key}" tidak boleh punya nilai di template.`)
  }
}

// gitignore
const gitignore = readText('.gitignore')
if (gitignore === null) {
  fail('.gitignore tidak ada. Secret bisa ikut ter-commit. Jalankan: bun run env:check --init')
} else {
  const lines = gitignore.split(/\r?\n/).map((line) => line.trim())
  const ignoresEnv = lines.some((line) => ['.env', '/.env', '.env*', '.env.*', '*.env'].includes(line))
  const broadPattern = lines.some((line) => line === '.env*' || line === '.env.*')
  const negation = lines.includes('!.env.example')
  if (!ignoresEnv) fail('.gitignore belum mengabaikan .env (jalankan: bun run env:check --init).')
  if (broadPattern && !negation) warn('.gitignore memakai .env* tanpa "!.env.example"; template ikut terabaikan.')
}

scanCode(manifest, manifestPath)

for (const key of unused) {
  if (strict) fail(`Manifest "${key}" tidak dipakai di kode. Hapus, atau tandai "allowUnused": true.`)
  else warn(`Manifest "${key}" tidak dipakai di kode. Hapus, atau tandai "allowUnused": true.`)
}

// ---------------------------------------------------------------- report
function report(): void {
  const summary = {
    manifest: manifestPath,
    environments: envNames,
    files: files,
    vars: manifest.vars.length,
    changed,
    errors,
    warnings,
    unused,
  }
  if (jsonMode) {
    console.log(JSON.stringify({ ok: errors.length === 0, ...summary }, null, 2))
    return
  }
  console.log('🔐 Env Single-Source Check\n')
  console.log(`Manifest : ${manifestPath}`)
  console.log(`Env      : ${envNames.join(', ')} (${manifest.vars.length} variabel)`)
  if (changed.length > 0) {
    console.log('\n✍️  Diubah:')
    for (const file of [...new Set(changed)]) console.log(`  - ${file}`)
  }
  if (warnings.length > 0) {
    console.log('\n⚠️  Peringatan:')
    for (const warning of warnings.slice(0, 40)) console.log(`  ! ${warning}`)
    if (warnings.length > 40) console.log(`  ! ...dan ${warnings.length - 40} lainnya.`)
  }
  if (errors.length > 0) {
    console.log('\n❌ Error:')
    for (const error of errors.slice(0, 60)) console.log(`  ✗ ${error}`)
    if (errors.length > 60) console.log(`  ✗ ...dan ${errors.length - 60} lainnya.`)
    console.log('\nDrift diperbaiki dengan: bun run env:fix && bun run env:prune')
  } else {
    console.log('\n✅ Semua file env sinkron dengan manifest.')
  }
}

report()
process.exit(errors.length > 0 ? 1 : 0)
