#!/usr/bin/env bun
/**
 * Env Single-Source Checker.
 *
 * `config/env.manifest.json` is the contract. `.env*` files are only derived outputs.
 *
 *   bun run env:check              # validate drift, orphan keys, and leaked secrets
 *   bun run env:check --strict     # unused keys in code = error (suitable for CI)
 *   bun run env:fix                # fill missing keys in ALL files + regenerate .env.example
 *   bun run env:prune              # remove keys that are not in the manifest
 *   bun run env:init               # create env files + .gitignore from the manifest
 *   bun run env:check --json       # machine-readable output
 *
 * Exit 1 if there are errors (or unused-key warnings in --strict mode).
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
  --json              JSON output for agents/CI
  --strict            treat unused code keys as errors
  --fix               fill missing keys in all files + regenerate .env.example
  --prune             remove keys that are not in the manifest
  --init              create env files & .gitignore from the manifest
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
    '# Env template — GENERATED from config/env.manifest.json.',
    '# Do not edit manually. Update the manifest, then run: bun run env:fix',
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
    '# env — secrets must not be committed',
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
    if (!manifestKeys.has(key)) fail(`Code references "${key}" but it is not in the manifest.`)
  }
  return `${manifestKeys.size} keys, ${referenced.size} code references`
}

// ---------------------------------------------------------------- load
if (!fs.existsSync(manifestPath)) {
  console.error(`❌ Manifest not found: ${manifestPath}\n   Create it from templates, or run: bun scripts/env-check.ts --init`)
  process.exit(1)
}

let manifest: Manifest
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as Manifest
} catch (error) {
  console.error(`❌ Manifest is not valid JSON: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}

const envNames = Array.isArray(manifest.environments) ? manifest.environments : []
const files = manifest.files ?? {}

if (!Array.isArray(manifest.vars) || manifest.vars.length === 0) fail('Manifest must have "vars" with at least one variable.')
if (envNames.length === 0) fail('Manifest must have "environments" (e.g. ["local","sandbox","production"]).')
if (typeof files.example !== 'string') fail('Manifest "files.example" is required.')

const seenKeys = new Set<string>()
for (const [index, variable] of (manifest.vars ?? []).entries()) {
  const label = variable?.key ?? `vars[${index}]`
  if (!variable || typeof variable.key !== 'string') {
    fail(`${label}: "key" must be a string.`)
    continue
  }
  if (!KEY_PATTERN.test(variable.key)) fail(`${label}: key must be UPPER_SNAKE_CASE.`)
  if (seenKeys.has(variable.key)) fail(`Duplicate key in manifest: ${variable.key}.`)
  seenKeys.add(variable.key)
  if (variable.scope !== 'server' && variable.scope !== 'client') {
    fail(`${label}: "scope" must be "server" or "client".`)
  }
  const isClient = variable.scope === 'client'
  const prefixed = CLIENT_PREFIXES.some((prefix) => variable.key.startsWith(prefix))
  if (isClient && !prefixed) fail(`${label}: client variables must use a VITE_ or PUBLIC_ prefix.`)
  if (!isClient && prefixed) fail(`${label}: server variables must not use VITE_/PUBLIC_ prefixes (they leak into the bundle).`)
  if (isClient && variable.secret) fail(`${label}: client variables must not be secret.`)
  for (const env of variable.required ?? []) {
    if (!envNames.includes(env)) fail(`${label}: "required" contains unknown environment: ${env}.`)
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
    writeText(file, `# ${env} — generated from ${manifestPath}\n${lines.join('\n')}\n`)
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
    fail(`Manifest is missing "files.${env}".`)
    continue
  }
  const text = readText(file)
  if (text === null) {
    warn(`File ${file} does not exist yet (run --init or --fix).`)
    continue
  }
  const parsed = parseEnv(text)
  for (const duplicate of parsed.duplicates) fail(`${file}: duplicate key "${duplicate}".`)
  for (const variable of manifest.vars) {
    if (!parsed.entries.has(variable.key)) {
      fail(`${file}: "${variable.key}" is missing (drift). Run: bun run env:fix`)
      continue
    }
    const value = parsed.entries.get(variable.key) ?? ''
    if ((variable.required ?? []).includes(env) && value === '') {
      fail(`${file}: "${variable.key}" is required for ${env} but is empty.`)
    }
    if (value !== '' && PLACEHOLDER.test(value)) warn(`${file}: "${variable.key}" is still a placeholder.`)
    else if (variable.secret && value !== '' && value.length < 16) {
      warn(`${file}: "${variable.key}" is short (<16 characters) for a secret.`)
    }
  }
  const known = new Set(manifest.vars.map((v) => v.key))
  for (const key of parsed.entries.keys()) {
    if (!known.has(key)) fail(`${file}: "${key}" is not in the manifest (dead key). Run: bun run env:prune`)
  }
}

if (exampleText === null) {
  fail(`${files.example} does not exist. Run: bun run env:fix`)
} else {
  const parsed = parseEnv(exampleText)
  for (const duplicate of parsed.duplicates) fail(`${files.example}: duplicate key "${duplicate}".`)
  const known = new Set(manifest.vars.map((v) => v.key))
  for (const variable of manifest.vars) {
    if (!parsed.entries.has(variable.key)) fail(`${files.example}: "${variable.key}" is missing. Run: bun run env:fix`)
  }
  for (const key of parsed.entries.keys()) {
    if (!known.has(key)) fail(`${files.example}: "${key}" is not in the manifest. Run: bun run env:prune`)
  }
  for (const variable of manifest.vars) {
    const value = parsed.entries.get(variable.key) ?? ''
    if (variable.secret && value !== '') fail(`${files.example}: secret "${variable.key}" must not have a value in the template.`)
  }
}

// gitignore
const gitignore = readText('.gitignore')
if (gitignore === null) {
  fail('.gitignore is missing. Secrets could be committed. Run: bun run env:check --init')
} else {
  const lines = gitignore.split(/\r?\n/).map((line) => line.trim())
  const ignoresEnv = lines.some((line) => ['.env', '/.env', '.env*', '.env.*', '*.env'].includes(line))
  const broadPattern = lines.some((line) => line === '.env*' || line === '.env.*')
  const negation = lines.includes('!.env.example')
  if (!ignoresEnv) fail('.gitignore does not ignore .env (run: bun run env:check --init).')
  if (broadPattern && !negation) warn('.gitignore uses .env* without "!.env.example"; the template will also be ignored.')
}

scanCode(manifest, manifestPath)

for (const key of unused) {
  if (strict) fail(`Manifest key "${key}" is not used in code. Remove it, or mark "allowUnused": true.`)
  else warn(`Manifest key "${key}" is not used in code. Remove it, or mark "allowUnused": true.`)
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
  console.log(`Env      : ${envNames.join(', ')} (${manifest.vars.length} variables)`)
  if (changed.length > 0) {
    console.log('\n✍️  Changed:')
    for (const file of [...new Set(changed)]) console.log(`  - ${file}`)
  }
  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:')
    for (const warning of warnings.slice(0, 40)) console.log(`  ! ${warning}`)
    if (warnings.length > 40) console.log(`  ! ...and ${warnings.length - 40} more.`)
  }
  if (errors.length > 0) {
    console.log('\n❌ Errors:')
    for (const error of errors.slice(0, 60)) console.log(`  ✗ ${error}`)
    if (errors.length > 60) console.log(`  ✗ ...and ${errors.length - 60} more.`)
    console.log('\nFix drift with: bun run env:fix && bun run env:prune')
  } else {
    console.log('\n✅ All env files are in sync with the manifest.')
  }
}

report()
process.exit(errors.length > 0 ? 1 : 0)
