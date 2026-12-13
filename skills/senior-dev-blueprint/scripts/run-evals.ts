#!/usr/bin/env bun
/**
 * Evals harness for senior-dev-blueprint.
 *
 * Usage:
 *   bun scripts/run-evals.ts                           # validate all evals + rubrics + referenced files
 *   bun scripts/run-evals.ts --list                    # list all eval cases and types
 *   bun scripts/run-evals.ts --prompt <id>             # print prompt + rubric for an agent run
 *   bun scripts/run-evals.ts --rubric <id>             # print the rubric as markdown
 *   bun scripts/run-evals.ts --grade <id> <file>       # grade a transcript against the eval rubric
 *   bun scripts/run-evals.ts --grade-all <dir>         # grade <dir>/<eval-id>.md transcripts
 */
import fs from 'node:fs'
import path from 'node:path'
import {
  DEFAULT_THRESHOLD,
  formatGradeReport,
  formatRubricMarkdown,
  gradeTranscript,
  validateRubric,
  type RubricCriterion,
} from './eval-lib.ts'

interface EvalCase {
  id: string
  type: 'positive' | 'negative'
  description: string
  prompt: string
  expected_behavior: {
    should_trigger: boolean
    rubric?: RubricCriterion[]
    pass_threshold?: number
    [key: string]: unknown
  }
}

interface EvalsFile {
  skill_name: string
  version: string
  evals: EvalCase[]
}

const ROOT = (() => {
  let dir = path.resolve(import.meta.dir, '..')
  for (let i = 0; i < 6; i += 1) {
    if (fs.existsSync(path.join(dir, 'evals/evals.json'))) return dir
    const parent = path.dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  return path.resolve(import.meta.dir, '..')
})()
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

  const threshold = item.expected_behavior?.pass_threshold
  if (threshold !== undefined && (typeof threshold !== 'number' || threshold <= 0 || threshold > 1)) {
    errors.push(`${item.id}: expected_behavior.pass_threshold must be a number in (0, 1].`)
  }

  validateRubric(item.id, item.expected_behavior?.rubric, errors)

  // Verify any explicitly referenced references/*.md files exist on disk.
  const serialized = JSON.stringify(item.expected_behavior ?? {})
  const refs = serialized.match(/references\/[a-z0-9-]+\.md/g) ?? []
  for (const refPath of refs) {
    if (!fs.existsSync(path.join(ROOT, refPath))) {
      errors.push(`${item.id}: references missing file ${refPath}`)
    }
  }
}

function findEval(id: string): EvalCase {
  const found = raw.evals.find((e) => e.id === id)
  if (!found) {
    console.error(`Eval not found: ${id}`)
    process.exit(1)
  }
  return found
}

function rubricOf(item: EvalCase): RubricCriterion[] {
  return item.expected_behavior.rubric ?? []
}

function thresholdOf(item: EvalCase): number {
  return item.expected_behavior.pass_threshold ?? DEFAULT_THRESHOLD
}

const promptIdx = args.indexOf('--prompt')
if (promptIdx >= 0) {
  const found = findEval(String(args[promptIdx + 1]))
  console.log(found.prompt)
  if (rubricOf(found).length > 0) {
    console.log('\n---\n')
    console.log(formatRubricMarkdown(found.id, rubricOf(found)))
  }
  process.exit(0)
}

const rubricIdx = args.indexOf('--rubric')
if (rubricIdx >= 0) {
  const found = findEval(String(args[rubricIdx + 1]))
  if (rubricOf(found).length === 0) {
    console.error(`Eval ${found.id} has no rubric. Add expected_behavior.rubric first.`)
    process.exit(1)
  }
  console.log(formatRubricMarkdown(found.id, rubricOf(found)))
  process.exit(0)
}

const gradeIdx = args.indexOf('--grade')
if (gradeIdx >= 0) {
  const found = findEval(String(args[gradeIdx + 1]))
  const transcriptPath = args[gradeIdx + 2]
  if (!transcriptPath) {
    console.error('Usage: bun scripts/run-evals.ts --grade <eval-id> <transcript-file>')
    process.exit(1)
  }
  if (rubricOf(found).length === 0) {
    console.error(`Eval ${found.id} has no rubric; nothing to grade.`)
    process.exit(1)
  }
  if (!fs.existsSync(transcriptPath)) {
    console.error(`Transcript not found: ${transcriptPath}`)
    process.exit(1)
  }
  const transcript = fs.readFileSync(transcriptPath, 'utf-8')
  const report = gradeTranscript(rubricOf(found), transcript, thresholdOf(found))
  console.log(formatGradeReport(found.id, report))
  process.exit(report.passed ? 0 : 1)
}

const gradeAllIdx = args.indexOf('--grade-all')
if (gradeAllIdx >= 0) {
  const dir = args[gradeAllIdx + 1]
  if (!dir || !fs.existsSync(dir)) {
    console.error('Usage: bun scripts/run-evals.ts --grade-all <transcript-dir>')
    process.exit(1)
  }
  let graded = 0
  let failed = 0
  for (const item of raw.evals) {
    const rubric = rubricOf(item)
    if (rubric.length === 0) continue
    const file = path.join(dir, `${item.id}.md`)
    if (!fs.existsSync(file)) continue
    const report = gradeTranscript(rubric, fs.readFileSync(file, 'utf-8'), thresholdOf(item))
    graded += 1
    if (!report.passed) {
      failed += 1
      console.error(formatGradeReport(item.id, report))
    } else {
      console.log(`PASS ${item.id} (${report.earnedWeight}/${report.totalWeight})`)
    }
  }
  console.log(`\nGraded ${graded} rubric transcript(s), ${failed} failed.`)
  process.exit(failed === 0 && graded > 0 ? 0 : 1)
}

if (args.includes('--list')) {
  for (const item of raw.evals) {
    const rubricTag = rubricOf(item).length > 0 ? ` [${rubricOf(item).length} rubric]` : ''
    console.log(`[${item.type}] ${item.id} — ${item.description}${rubricTag}`)
  }
  process.exit(0)
}

if (errors.length > 0) {
  console.error('❌ Evals check failed:')
  for (const err of errors) console.error(`  - ${err}`)
  process.exit(1)
}

const positiveCount = raw.evals.filter((e) => e.type === 'positive').length
const negativeCount = raw.evals.filter((e) => e.type === 'negative').length
const rubricCount = raw.evals.filter((e) => (e.expected_behavior.rubric ?? []).length > 0).length
console.log(
  `✅ Evals verified: ${raw.evals.length} cases (${positiveCount} positive, ${negativeCount} negative, ${rubricCount} with rubrics), all schemas, rubrics, and reference paths valid.`,
)
