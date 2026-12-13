#!/usr/bin/env bun
/**
 * Validates workflows/blueprint.icvs and compiles it into references/workflow-dag.md
 * using icvs-wasm (zero native binary required).
 *
 * Usage:
 *   bun scripts/sync-icvs.ts          # compile and write references/workflow-dag.md
 *   bun scripts/sync-icvs.ts --check  # verify valid & in-sync without writing (exits 1 on drift)
 */
import fs from 'node:fs'
import path from 'node:path'
import { export_dot, export_markdown, initSync, validate } from 'icvs-wasm'

const ROOT = path.resolve(import.meta.dir, '..')
const ICVS_PATH = path.join(ROOT, 'workflows', 'blueprint.icvs')
const OUT_PATH = path.join(ROOT, 'references', 'workflow-dag.md')
const WASM_PATH = path.join(ROOT, 'node_modules', 'icvs-wasm', 'icvs_wasm_bg.wasm')
const checkOnly = process.argv.includes('--check')

if (!fs.existsSync(ICVS_PATH)) {
  console.error(`❌ Missing source file: ${path.relative(ROOT, ICVS_PATH)}`)
  process.exit(1)
}
if (!fs.existsSync(WASM_PATH)) {
  console.error('❌ Missing icvs-wasm binary. Run: bun install')
  process.exit(1)
}

initSync({ module: fs.readFileSync(WASM_PATH) })

const source = fs.readFileSync(ICVS_PATH, 'utf-8')
const rawValidation = validate(source)
const validation = (
  typeof rawValidation === 'string' ? JSON.parse(rawValidation) : rawValidation
) as {
  is_valid: boolean
  errors: string[]
  warnings: string[]
  node_count: number
  edge_count: number
  orphan_nodes: string[]
}

if (!validation.is_valid || validation.errors.length > 0 || validation.orphan_nodes.length > 0) {
  console.error('❌ ICVS validation failed:')
  for (const err of validation.errors) console.error(`  - ${err}`)
  if (validation.orphan_nodes.length > 0) {
    console.error(`  - Orphan nodes: ${validation.orphan_nodes.join(', ')}`)
  }
  process.exit(1)
}

const compiledMd = export_markdown(source, 'agentskills')
  .replace(/[ \t]+$/gm, '')
  .trim()
const dotGraph = export_dot(source).trim()

const generated = [
  '<!-- AUTO-GENERATED from workflows/blueprint.icvs via `bun scripts/sync-icvs.ts`. Do not edit manually. -->',
  '',
  '# Execution Workflow DAG (Compiled from `.icvs`)',
  '',
  `Source: [\`workflows/blueprint.icvs\`](../workflows/blueprint.icvs) (${validation.node_count} nodes, ${validation.edge_count} edges, 0 orphans).`,
  '',
  compiledMd,
  '',
  '## Graphviz DOT Export',
  '',
  '```dot',
  dotGraph,
  '```',
  '',
].join('\n')

if (checkOnly) {
  if (!fs.existsSync(OUT_PATH)) {
    console.error(`❌ Missing generated file: ${path.relative(ROOT, OUT_PATH)}. Run: bun scripts/sync-icvs.ts`)
    process.exit(1)
  }
  const current = fs.readFileSync(OUT_PATH, 'utf-8')
  if (current !== generated) {
    console.error(`❌ ${path.relative(ROOT, OUT_PATH)} is out of sync with workflows/blueprint.icvs. Run: bun scripts/sync-icvs.ts`)
    process.exit(1)
  }
  console.log(`✅ ICVS DAG verified (${validation.node_count} nodes, ${validation.edge_count} edges) and in sync.`)
  process.exit(0)
}

fs.writeFileSync(OUT_PATH, generated, 'utf-8')
console.log(`✅ Compiled ${path.relative(ROOT, ICVS_PATH)} -> ${path.relative(ROOT, OUT_PATH)} (${validation.node_count} nodes, ${validation.edge_count} edges).`)
