#!/usr/bin/env bun
/**
 * Syncs root skill payload (SKILL.md, references/, assets/, scripts/, README.md, LICENSE, CREDITS.md)
 * into skills/senior-dev-blueprint/ for multi-agent plugin loaders (Antigravity, Claude, Codex, Cursor, etc.).
 *
 * Usage:
 *   bun scripts/sync-plugin-skills.ts          # sync files
 *   bun scripts/sync-plugin-skills.ts --check  # verify in-sync without writing (exits 1 on drift)
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dir, '..')
const DEST = path.join(ROOT, 'skills', 'senior-dev-blueprint')
const ITEMS = ['SKILL.md', 'README.md', 'LICENSE', 'CREDITS.md', 'references', 'assets', 'scripts']
const checkOnly = process.argv.includes('--check')

function listFiles(base: string, rel = ''): string[] {
  const full = path.join(base, rel)
  if (!fs.existsSync(full)) return []
  const stat = fs.statSync(full)
  if (stat.isFile()) return [rel]
  const out: string[] = []
  for (const entry of fs.readdirSync(full)) {
    out.push(...listFiles(base, rel ? path.join(rel, entry) : entry))
  }
  return out.sort()
}

if (checkOnly) {
  const drifts: string[] = []
  for (const item of ITEMS) {
    const srcBase = path.join(ROOT, item)
    const dstBase = path.join(DEST, item)
    const srcFiles = listFiles(srcBase)
    const dstFiles = listFiles(dstBase)
    if (JSON.stringify(srcFiles) !== JSON.stringify(dstFiles)) {
      drifts.push(`File list mismatch under ${item}/`)
      continue
    }
    for (const rel of srcFiles) {
      const srcPath = rel ? path.join(srcBase, rel) : srcBase
      const dstPath = rel ? path.join(dstBase, rel) : dstBase
      if (Buffer.compare(fs.readFileSync(srcPath), fs.readFileSync(dstPath)) !== 0) {
        drifts.push(`Content drift: ${rel ? path.join(item, rel) : item}`)
      }
    }
  }
  if (drifts.length > 0) {
    console.error('❌ Plugin skill mirror (skills/senior-dev-blueprint) is out of sync:')
    for (const d of drifts.slice(0, 20)) console.error(`  - ${d}`)
    console.error('Run: bun scripts/sync-plugin-skills.ts')
    process.exit(1)
  }
  console.log('✅ Plugin skill mirror (skills/senior-dev-blueprint) is in sync.')
  process.exit(0)
}

fs.rmSync(DEST, { recursive: true, force: true })
fs.mkdirSync(DEST, { recursive: true })
for (const item of ITEMS) {
  const src = path.join(ROOT, item)
  if (!fs.existsSync(src)) continue
  fs.cpSync(src, path.join(DEST, item), { recursive: true, force: true })
}
console.log(`✅ Synced ${ITEMS.length} items into ${path.relative(ROOT, DEST)}`)
