#!/usr/bin/env bun
/**
 * UI Manifest checker — project UI memory.
 *
 * Usage:
 *   bun run scripts/ui-manifest.ts                 # read docs/ui-manifest.json
 *   bun run scripts/ui-manifest.ts path/to.json
 *   bun run scripts/ui-manifest.ts --json          # machine-readable output
 *   bun run scripts/ui-manifest.ts --toon          # token-efficient TOON output for AI agents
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

const flags = new Set(args.filter((a: string) => a.startsWith('--')))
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
const toonMode = flags.has('--toon')
const skipFiles = flags.has('--no-files')
const manifestPath = positional[0] ?? 'docs/ui-manifest.json'

const errors: string[] = []
const warnings: string[] = []
const summary: Json = {}
let parsedManifest: Json | null = null

function escapeToonCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  const raw = Array.isArray(value) ? value.map((v) => String(v ?? '')).join('|') : String(value)
  if (/[",\r\n]/.test(raw) || raw.startsWith(' ') || raw.endsWith(' ')) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

function encodeToonRows(name: string, rows: ReadonlyArray<Json>, keys: ReadonlyArray<string>): string {
  const header = `${name}[${rows.length}]{${keys.join(',')}}:`
  if (rows.length === 0) return header
  return [header, ...rows.map((row) => keys.map((k) => escapeToonCell(row[k])).join(','))].join('\n')
}

export async function formatManifestAsToon(
  manifest: Json | null,
  ok: boolean,
  errList: ReadonlyArray<string>,
  warnList: ReadonlyArray<string>,
): Promise<string> {
  const payload: Json = { status: ok ? 'valid' : 'invalid' }
  if (manifest) {
    if (isRecord(manifest.design)) {
      payload.design = {
        style: manifest.design.style,
        radiusCeiling: manifest.design.radiusCeiling,
        container: manifest.design.container,
      }
    }
    if (Array.isArray(manifest.components)) {
      payload.components = manifest.components.filter(isRecord).map((c) => ({
        name: c.name,
        kind: c.kind,
        status: c.status,
        file: c.file,
      }))
    }
    if (Array.isArray(manifest.pages)) {
      payload.pages = manifest.pages.filter(isRecord).map((p) => ({
        name: p.name,
        route: p.route,
        status: p.status,
        file: p.file,
      }))
    }
  }
  if (errList.length > 0) payload.errors = [...errList]
  if (warnList.length > 0) payload.warnings = [...warnList]

  try {
    const toonPkg = '@toon-format/toon'
    const mod = (await import(toonPkg)) as { encode: (value: unknown) => string }
    return mod.encode(payload)
  } catch {
    // Fallback for standalone repos that have not installed @toon-format/toon yet
    const lines: string[] = [`status: ${String(payload.status)}`]
    if (isRecord(payload.design)) {
      lines.push(encodeToonRows('design', [payload.design], ['style', 'radiusCeiling', 'container']))
    }
    if (Array.isArray(payload.components)) {
      lines.push(encodeToonRows('components', payload.components as Json[], ['name', 'kind', 'status', 'file']))
    }
    if (Array.isArray(payload.pages)) {
      lines.push(encodeToonRows('pages', payload.pages as Json[], ['name', 'route', 'status', 'file']))
    }
    if (errList.length > 0) {
      lines.push(encodeToonRows('errors', errList.map((message) => ({ message })), ['message']))
    }
    if (warnList.length > 0) {
      lines.push(encodeToonRows('warnings', warnList.map((message) => ({ message })), ['message']))
    }
    return lines.join('\n')
  }
}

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

export type ContrastResult = { pair: string; ratio: number; pass: boolean }

export function parseHexColor(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      Number.parseInt(clean[0] + clean[0], 16),
      Number.parseInt(clean[1] + clean[1], 16),
      Number.parseInt(clean[2] + clean[2], 16),
    ]
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      Number.parseInt(clean.slice(0, 2), 16),
      Number.parseInt(clean.slice(2, 4), 16),
      Number.parseInt(clean.slice(4, 6), 16),
    ]
  }
  return null
}

export function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number): number => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

export function contrastRatio(fgHex: string, bgHex: string): number | null {
  const fg = parseHexColor(fgHex)
  const bg = parseHexColor(bgHex)
  if (!fg || !bg) return null
  const l1 = relativeLuminance(fg)
  const l2 = relativeLuminance(bg)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100
}

export function checkContrastPairs(
  colors: Record<string, unknown>,
  prefix = '',
): { results: ContrastResult[]; failures: string[] } {
  const pairs: Array<[string, string]> = [
    ['ink', 'canvas'],
    ['ink', 'surface'],
    ['ink', 'surfaceRaised'],
    ['textSecondary', 'canvas'],
    ['textSecondary', 'surface'],
  ]
  const results: ContrastResult[] = []
  const failures: string[] = []
  for (const [fgKey, bgKey] of pairs) {
    const fgVal = colors[fgKey]
    const bgVal = colors[bgKey]
    if (typeof fgVal !== 'string' || typeof bgVal !== 'string') continue
    const ratio = contrastRatio(fgVal, bgVal)
    if (ratio === null) continue
    const pass = ratio >= 4.5
    const label = prefix ? `${prefix}:${fgKey}/${bgKey}` : `${fgKey}/${bgKey}`
    results.push({ pair: label, ratio, pass })
    if (!pass) {
      failures.push(`WCAG AA contrast fail for ${label} (${fgVal} on ${bgVal}): ${ratio}:1 < 4.5:1`)
    }
  }
  return { results, failures }
}

export function extractDarkCssColors(cssText: string): Record<string, string> {
  const darkBlockMatch = cssText.match(/(?:\.dark|\[data-theme=["']dark["']\])[^{]*\{([^}]*)\}/s)
  if (!darkBlockMatch) return {}
  const body = darkBlockMatch[1]
  const readVar = (names: string[]): string | undefined => {
    for (const name of names) {
      const m = body.match(new RegExp(`${name}\\s*:\\s*(#[0-9a-fA-F]{3,6})`))
      if (m) return m[1]
    }
    return undefined
  }
  const out: Record<string, string> = {}
  const ink = readVar(['--ds-text-primary', '--color-ink', '--ink'])
  const textSecondary = readVar(['--ds-text-secondary', '--color-text-secondary', '--text-secondary'])
  const canvas = readVar(['--ds-canvas', '--color-canvas', '--canvas'])
  const surface = readVar(['--ds-surface', '--color-surface', '--surface'])
  const surfaceRaised = readVar(['--ds-surface-raised', '--color-surface-raised', '--surface-raised'])
  if (ink) out.ink = ink
  if (textSecondary) out.textSecondary = textSecondary
  if (canvas) out.canvas = canvas
  if (surface) out.surface = surface
  if (surfaceRaised) out.surfaceRaised = surfaceRaised
  return out
}

if (import.meta.main) {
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
    parsedManifest = raw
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

    // WCAG AA contrast check on tokens.colors pairs (light) and .dark CSS block
    const allContrastResults: ContrastResult[] = []
    if (isRecord(raw.tokens) && isRecord(raw.tokens.colors)) {
      const { results, failures } = checkContrastPairs(raw.tokens.colors)
      allContrastResults.push(...results)
      for (const msg of failures) fail(msg)
    }
    if (!skipFiles && isRecord(design) && typeof design.tokensFile === 'string') {
      const resolvedTokens = path.resolve(root, design.tokensFile)
      if (fs.existsSync(resolvedTokens)) {
        const cssText = fs.readFileSync(resolvedTokens, 'utf-8')
        const darkColors = extractDarkCssColors(cssText)
        const { results, failures } = checkContrastPairs(darkColors, 'dark')
        allContrastResults.push(...results)
        for (const msg of failures) fail(msg)
      }
    }
    if (allContrastResults.length > 0) summary.contrastChecks = allContrastResults
  } else {
    fail('Manifest content must be a JSON object.')
  }
}

// Heuristic audit: hex/arbitrary classes, UI copy-slop, and unreplaced outline:none.
if (auditDir) {
  const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.output', 'coverage'])
  const EXT = new Set(['.vue', '.ts', '.tsx', '.js', '.jsx', '.html'])
  const UI_EXT = new Set(['.vue', '.tsx', '.jsx', '.html'])
  const CLASS_PATTERN = /class="[^"]*(#[0-9a-fA-F]{3,8}|(?:rounded|p|m|gap|text|w|h)-\[[^\]]+\])/
  const GENERIC_COPY_PATTERN = /\b(Get Started|Learn More|Try Now|AI Powered|Next Generation|Revolutionary|Seamless|Cutting Edge)\b/
  const OUTLINE_NONE_PATTERN = /(?:outline-none|outline:\s*none)/
  const FOCUS_REPLACEMENT_PATTERN = /(?:focus:|focus-visible:|ring-)/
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
      const ext = path.extname(entry.name)
      if (!EXT.has(ext)) continue
      if (entry.name.includes('design-system')) continue
      const lines = fs.readFileSync(full, 'utf-8').split('\n')
      const rel = path.relative(process.cwd(), full)
      lines.forEach((line: string, index: number) => {
        const loc = `${rel}:${index + 1}`
        if (CLASS_PATTERN.test(line)) findings.push(`Hex/arbitrary class: ${loc}`)
        if (OUTLINE_NONE_PATTERN.test(line) && !FOCUS_REPLACEMENT_PATTERN.test(line)) {
          findings.push(`Unreplaced outline:none: ${loc}`)
        }
        if (UI_EXT.has(ext)) {
          const trimmed = line.trim()
          const isComment = trimmed.startsWith('//') || trimmed.startsWith('<!--') || trimmed.startsWith('*')
          if (!isComment && line.includes('—')) findings.push(`Em dash in UI markup: ${loc}`)
          if (!isComment && GENERIC_COPY_PATTERN.test(line)) findings.push(`Generic CTA/AI buzzword: ${loc}`)
        }
      })
    }
  }

  walk(auditDir)
  summary.auditFindings = findings.length
  for (const finding of findings.slice(0, 50)) {
    warnings.push(finding)
  }
  if (findings.length > 50) warnings.push(`...and ${findings.length - 50} more findings.`)
}

if (jsonMode) {
  console.log(JSON.stringify({ ok: errors.length === 0, manifestPath, summary, errors, warnings }, null, 2))
} else if (toonMode) {
  console.log(await formatManifestAsToon(parsedManifest, errors.length === 0, errors, warnings))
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
  if (Array.isArray(summary.contrastChecks)) {
    const formatted = (summary.contrastChecks as Array<{ pair: string; ratio: number; pass: boolean }>)
      .map((c) => `${c.pair} ${c.ratio}:1 ${c.pass ? '✓' : '✗'}`)
      .join(', ')
    console.log(`Contrast  : ${formatted}`)
  }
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
}
