/**
 * Deterministic rubric grading for behavioral evals.
 *
 * Rubrics are evidence checks, not an LLM judge: each criterion names regex
 * patterns that must appear (require) and must not appear (forbid) in an agent
 * transcript. A transcript is the agent's visible output/plan/evidence log.
 *
 * This is intentionally strict and reproducible so CI can prove the harness
 * works. A human/LLM judge can still review the same transcript for nuance.
 */

export interface RubricCriterion {
  id: string
  check: string
  weight?: number
  require?: string[]
  forbid?: string[]
  evidence?: string
}

export interface RubricResult {
  id: string
  check: string
  weight: number
  passed: boolean
  missing: string[]
  forbidden: string[]
  invalid: string[]
}

export interface GradeReport {
  score: number
  threshold: number
  passed: boolean
  totalWeight: number
  earnedWeight: number
  criteria: RubricResult[]
}

export const DEFAULT_THRESHOLD = 0.8

function compile(pattern: string): RegExp | null {
  try {
    return new RegExp(pattern, 'i')
  } catch {
    return null
  }
}

export function validateRubric(evalId: string, rubric: unknown, errors: string[]): void {
  if (rubric === undefined) return
  if (!Array.isArray(rubric) || rubric.length === 0) {
    errors.push(`${evalId}: rubric must be a non-empty array when present.`)
    return
  }

  const seen = new Set<string>()
  for (const [index, raw] of rubric.entries()) {
    const label = `${evalId}: rubric[${index}]`
    if (!raw || typeof raw !== 'object') {
      errors.push(`${label} must be an object.`)
      continue
    }
    const criterion = raw as Partial<RubricCriterion>
    if (!criterion.id || typeof criterion.id !== 'string') {
      errors.push(`${label} is missing "id".`)
    } else if (seen.has(criterion.id)) {
      errors.push(`${label} duplicates criterion id "${criterion.id}".`)
    } else {
      seen.add(criterion.id)
    }

    if (!criterion.check || typeof criterion.check !== 'string' || criterion.check.trim().length < 10) {
      errors.push(`${label} is missing a descriptive "check" (>= 10 chars).`)
    }

    const weight = criterion.weight ?? 1
    if (typeof weight !== 'number' || !Number.isFinite(weight) || weight <= 0) {
      errors.push(`${label} "weight" must be a positive number.`)
    }

    const require = criterion.require ?? []
    const forbid = criterion.forbid ?? []
    if (!Array.isArray(require) || !Array.isArray(forbid)) {
      errors.push(`${label} "require" and "forbid" must be arrays of regex strings.`)
      continue
    }
    if (require.length === 0 && forbid.length === 0) {
      errors.push(`${label} needs at least one "require" or "forbid" pattern.`)
    }
    for (const pattern of [...require, ...forbid]) {
      if (typeof pattern !== 'string' || pattern.length === 0) {
        errors.push(`${label} has an empty or non-string pattern.`)
      } else if (!compile(pattern)) {
        errors.push(`${label} has an invalid regex: ${pattern}`)
      }
    }
  }
}

export function gradeTranscript(
  rubric: RubricCriterion[],
  transcript: string,
  threshold = DEFAULT_THRESHOLD,
): GradeReport {
  const criteria: RubricResult[] = []
  let totalWeight = 0
  let earnedWeight = 0

  for (const criterion of rubric) {
    const weight = typeof criterion.weight === 'number' && criterion.weight > 0 ? criterion.weight : 1
    totalWeight += weight

    const missing: string[] = []
    const forbidden: string[] = []
    const invalid: string[] = []

    for (const pattern of criterion.require ?? []) {
      const regex = compile(pattern)
      if (!regex) invalid.push(pattern)
      else if (!regex.test(transcript)) missing.push(pattern)
    }
    for (const pattern of criterion.forbid ?? []) {
      const regex = compile(pattern)
      if (!regex) invalid.push(pattern)
      else if (regex.test(transcript)) forbidden.push(pattern)
    }

    const passed = missing.length === 0 && forbidden.length === 0 && invalid.length === 0
    if (passed) earnedWeight += weight

    criteria.push({
      id: criterion.id,
      check: criterion.check,
      weight,
      passed,
      missing,
      forbidden,
      invalid,
    })
  }

  const score = totalWeight === 0 ? 0 : earnedWeight / totalWeight
  const hardFail =
    criteria.some((criterion) => criterion.forbidden.length > 0 || criterion.invalid.length > 0)
  return {
    score,
    threshold,
    passed: totalWeight > 0 && !hardFail && score >= threshold,
    totalWeight,
    earnedWeight,
    criteria,
  }
}

export function formatGradeReport(evalId: string, report: GradeReport): string {
  const lines: string[] = []
  lines.push(`Eval: ${evalId}`)
  lines.push(
    `Score: ${report.earnedWeight}/${report.totalWeight} (${(report.score * 100).toFixed(1)}%), threshold ${(report.threshold * 100).toFixed(0)}% -> ${report.passed ? 'PASS' : 'FAIL'}`,
  )
  for (const criterion of report.criteria) {
    lines.push(`  [${criterion.passed ? 'x' : ' '}] ${criterion.id} (weight ${criterion.weight}): ${criterion.check}`)
    if (criterion.missing.length > 0) lines.push(`      missing evidence: ${criterion.missing.join(' | ')}`)
    if (criterion.forbidden.length > 0) lines.push(`      forbidden claim: ${criterion.forbidden.join(' | ')}`)
    if (criterion.invalid.length > 0) lines.push(`      invalid regex: ${criterion.invalid.join(' | ')}`)
  }
  return lines.join('\n')
}

export function formatRubricMarkdown(evalId: string, rubric: RubricCriterion[]): string {
  const lines: string[] = [`# Rubric: ${evalId}`, '', '| ID | Weight | Criterion | Evidence patterns | Forbidden |', '| :--- | :--- | :--- | :--- | :--- |']
  for (const criterion of rubric) {
    const require = (criterion.require ?? []).map((p) => `\`${p}\``).join('<br>') || '—'
    const forbid = (criterion.forbid ?? []).map((p) => `\`${p}\``).join('<br>') || '—'
    lines.push(`| ${criterion.id} | ${criterion.weight ?? 1} | ${criterion.check} | ${require} | ${forbid} |`)
  }
  lines.push('')
  lines.push('Grade a transcript with: `bun scripts/run-evals.ts --grade <eval-id> <transcript.md>`')
  return lines.join('\n')
}
