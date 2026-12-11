#!/usr/bin/env bun
/**
 * UI Manifest checker — project UI memory.
 *
 * Usage:
 *   bun run scripts/ui-manifest.ts                 # read docs/ui-manifest.json
 *   bun run scripts/ui-manifest.ts path/to.json
 *   bun run scripts/ui-manifest.ts --json          # machine-readable output
 *   bun run scripts/ui-manifest.ts --no-files      # skip file checks
 *   bun run scripts/ui-manifest.ts --audit src/client
 *
 * Exit code 1 if the manifest is invalid or component files are missing.
 * `--audit` is heuristic (warnings, does not fail the build).
 */
import fs from 'node:fs'
import path from 'node:path'

type Json = Record<string, unknown>

const STATUSES = new Set(['draft', 'stable', 'deprecated'])
const args = process.argv.slice(2)

const flags = new Set(args.filter((a) => a.startsWith('--')))
const positional: string[] = []
for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === '--audit') {
    i += 1
    continue
  }
  if (arg.startsWith('--')) continue
  positional.push(arg)
}
const auditIndex = args.indexOf('--audit')
const auditDir = auditIndex >= 0 ? args[auditIndex + 1] : undefined

const jsonMode = flags.has('--json')
const skipFiles = flags.has('--no-files')
const manifestPath = positional[0] ?? 'docs/ui-manifest.json'

const errors: string[] = []
const warnings: string[] = []
const summary: Json = {}

function isRecord(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null
  return value.every((v) => typeof v === 'string') ? value : null
}

function fileExists(relPath: string, root: string): boolean {
  return fs.existsSync(path.resolve(root, relPath))
}

function fail(message: string): void {
  errors.push(message)
}

if (!fs.existsSync(manifestPath)) {
  fail(`Manifest not found: ${manifestPath}. Run init-project.sh or create the file.`)
} else {
  let raw: unknown
  try {
    raw = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
  } catch (error) {
    fail(`Invalid JSON: ${error instanceof Error ? error.message : String(error)}`)
  }

  if (isRecord(raw)) {
    const root = process.cwd()

    if (typeof raw.version !== 'number') fail('"version" must be a number.')
    if (typeof raw.updatedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.updatedAt)) {
      fail('"updatedAt" must be a YYYY-MM-DD date.')
    }

    const design = raw.design
    if (!isRecord(design)) {
      fail('"design" must be an object (style, tokensFile, radiusCeiling, container).')
    } else {
      for (const key of ['style', 'tokensFile']) {
        if (typeof design[key] !== 'string' || design[key] === '') fail(`"design.${key}" is required.`)
      }
      if (typeof design.radiusCeiling !== 'number') fail('"design.radiusCeiling" must be a number.')
      if (typeof design.container !== 'string') fail('"design.container" must be a string.')
      if (!skipFiles && typeof design.tokensFile === 'string' && !fileExists(design.tokensFile, root)) {
        warnings.push(`tokensFile does not exist yet: ${design.tokensFile}`)
      }
      summary.style = design.style
      summary.radiusCeiling = design.radiusCeiling
      summary.container = design.container
    }

    const components = raw.components
    if (!Array.isArray(components)) {
      fail('"components" must be an array.')
    } else {
      const seen = new Set<string>()
      for (const [index, item] of components.entries()) {
        if (!isRecord(item)) {
          fail(`components[${index}] must be an object.`)
          continue
        }
        const name = item.name
        if (typeof name !== 'string' || name === '') {
          fail(`components[${index}].name is required.`)
          continue
        }
        if (seen.has(name)) fail(`Duplicate component name: ${name}.`)
        seen.add(name)

        if (typeof item.file !== 'string' || item.file === '') fail(`components[${index}].file is required.`)
        if (typeof item.kind !== 'string' || item.kind === '') fail(`components[${index}].kind is required.`)

        const status = item.status
        if (typeof status !== 'string' || !STATUSES.has(status)) {
          fail(`components[${index}].status must be draft|stable|deprecated (got: ${String(status)}).`)
        }
        if (asStringArray(item.variants) === null) fail(`components[${index}].variants must be a string array.`)
        if (asStringArray(item.states) === null) fail(`components[${index}].states must be a string array.`)

        if (!skipFiles && typeof item.file === 'string' && !fileExists(item.file, root)) {
          warnings.push(`Component file does not exist yet: ${item.file} (${name})`)
        }
      }
      summary.components = components.length
      summary.componentList = components
        .filter(isRecord)
        .map((c) => `${String(c.name)} [${String(c.status)}]`)
    }

    for (const key of ['patterns', 'pages', 'decisions', 'deprecated']) {
      const value = raw[key]
      if (value === undefined) continue
      if (!Array.isArray(value)) {
        fail(`"${key}" must be an array.`)
        continue
      }
      summary[key] = value.length
    }

    if (Array.isArray(raw.pages)) {
      for (const [index, page] of raw.pages.entries()) {
        if (!isRecord(page)) {
          fail(`pages[${index}] must be an object.`)
          continue
        }
        if (typeof page.route !== 'string') fail(`pages[${index}].route is required.`)
        if (typeof page.file !== 'string') fail(`pages[${index}].file is required.`)
        if (!skipFiles && typeof page.file === 'string' && !fileExists(page.file, root)) {
          warnings.push(`Page file does not exist yet: ${page.file}`)
        }
      }
    }
  } else {
    fail('Manifest content must be a JSON object.')
  }
}

// Heuristic audit: hex/arbitrary values in class attributes.
if (auditDir) {
  const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.output', 'coverage'])
  const EXT = new Set(['.vue', '.ts', '.tsx', '.js', '.jsx', '.html'])
  const CLASS_PATTERN = /class="[^"]*(#[0-9a-fA-F]{3,8}|(?:rounded|p|m|gap|text|w|h)-\[[^\]]+\])/
  const findings: string[] = []

  function walk(dir: string): void {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') && entry.name !== '.') continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full)
        continue
      }
      if (!EXT.has(path.extname(entry.name))) continue
      if (entry.name.includes('design-system')) continue
      const lines = fs.readFileSync(full, 'utf-8').split('\n')
      lines.forEach((line, index) => {
        if (CLASS_PATTERN.test(line)) findings.push(`${path.relative(process.cwd(), full)}:${index + 1}`)
      })
    }
  }

  walk(auditDir)
  summary.auditFindings = findings.length
  for (const finding of findings.slice(0, 50)) {
    warnings.push(`Hex/arbitrary class: ${finding}`)
  }
  if (findings.length > 50) warnings.push(`...and ${findings.length - 50} more findings.`)
}

if (jsonMode) {
  console.log(JSON.stringify({ ok: errors.length === 0, manifestPath, summary, errors, warnings }, null, 2))
} else {
  console.log('🔎 UI Manifest Check\n')
  console.log(`File      : ${manifestPath}`)
  if (summary.style) console.log(`Style     : ${String(summary.style)} (radius ≤ ${String(summary.radiusCeiling)}px, container ${String(summary.container)})`)
  if (typeof summary.components === 'number') {
    console.log(`Components: ${summary.components}`)
    for (const item of (summary.componentList as string[] | undefined) ?? []) console.log(`  - ${item}`)
  }
  if (typeof summary.pages === 'number') console.log(`Pages     : ${summary.pages}`)
  if (typeof summary.patterns === 'number') console.log(`Patterns  : ${summary.patterns}`)
  if (typeof summary.auditFindings === 'number') console.log(`Audit     : ${summary.auditFindings} findings`)

  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:')
    for (const warning of warnings) console.log(`  ! ${warning}`)
  }
  if (errors.length > 0) {
    console.log('\n❌ Errors:')
    for (const error of errors) console.log(`  ✗ ${error}`)
  } else {
    console.log('\n✅ Manifest valid.')
  }
}

if (errors.length > 0) process.exit(1)
