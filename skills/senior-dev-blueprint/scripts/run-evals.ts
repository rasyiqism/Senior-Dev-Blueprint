#!/usr/bin/env bun
/**
 * Evals harness for senior-dev-blueprint.
 *
 * Usage:
 *   bun scripts/run-evals.ts                # validate all evals + referenced files
 *   bun scripts/run-evals.ts --list         # list all eval cases and types
 *   bun scripts/run-evals.ts --prompt <id>  # print raw prompt for piping to an agent CLI
 */
import fs from 'node:fs'
import path from 'node:path'

interface EvalCase {
  id: string
  type: 'positive' | 'negative'
  description: string
  prompt: string
  expected_behavior: {
    should_trigger: boolean
    [key: string]: unknown
  }
}

interface EvalsFile {
  skill_name: string
  version: string
  evals: EvalCase[]
}

const ROOT = path.resolve(import.meta.dir, '..')
const EVALS_PATH = path.join(ROOT, 'evals/evals.json')
const args = process.argv.slice(2)

const raw = JSON.parse(fs.readFileSync(EVALS_PATH, 'utf-8')) as EvalsFile
const errors: string[] = []
const seenIds = new Set<string>()

if (!Array.isArray(raw.evals) || raw.evals.length === 0) {
  errors.push('evals/evals.json must contain a non-empty "evals" array.')
}

for (const [index, item] of (raw.evals ?? []).entries()) {
  if (!item.id) errors.push(`evals[${index}] is missing "id".`)
  else if (seenIds.has(item.id)) errors.push(`Duplicate eval id: ${item.id}`)
  else seenIds.add(item.id)

  if (item.type !== 'positive' && item.type !== 'negative') {
    errors.push(`${item.id}: invalid type "${String(item.type)}"`)
  }
  if (!item.prompt || typeof item.prompt !== 'string' || item.prompt.trim().length < 10) {
    errors.push(`${item.id}: prompt must be a descriptive string (>= 10 chars).`)
  }
  const shouldTrigger = item.expected_behavior?.should_trigger
  if (item.type === 'positive' && shouldTrigger !== true) {
    errors.push(`${item.id}: positive eval must have expected_behavior.should_trigger = true`)
  }
  if (item.type === 'negative' && shouldTrigger !== false) {
    errors.push(`${item.id}: negative eval must have expected_behavior.should_trigger = false`)
  }

  // Verify any explicitly referenced references/*.md files exist on disk.
  const serialized = JSON.stringify(item.expected_behavior ?? {})
  const refs = serialized.match(/references\/[a-z0-9-]+\.md/g) ?? []
  for (const refPath of refs) {
    if (!fs.existsSync(path.join(ROOT, refPath))) {
      errors.push(`${item.id}: references missing file ${refPath}`)
    }
  }
}

const promptIdx = args.indexOf('--prompt')
if (promptIdx >= 0) {
  const targetId = args[promptIdx + 1]
  const found = raw.evals.find((e) => e.id === targetId)
  if (!found) {
    console.error(`Eval not found: ${String(targetId)}`)
    process.exit(1)
  }
  console.log(found.prompt)
  process.exit(0)
}

if (args.includes('--list')) {
  for (const item of raw.evals) {
    console.log(`[${item.type}] ${item.id} — ${item.description}`)
  }
}

if (errors.length > 0) {
  console.error('❌ Evals check failed:')
  for (const err of errors) console.error(`  - ${err}`)
  process.exit(1)
}

const positiveCount = raw.evals.filter((e) => e.type === 'positive').length
const negativeCount = raw.evals.filter((e) => e.type === 'negative').length
console.log(`✅ Evals verified: ${raw.evals.length} cases (${positiveCount} positive, ${negativeCount} negative), all schemas & reference paths valid.`)
