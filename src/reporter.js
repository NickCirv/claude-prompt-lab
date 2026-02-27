/**
 * Generates a markdown report for all experiments in .prompt-lab/experiments/.
 */

import { readdir, readFile, writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { buildComparison, loadResults, scoreResult } from './comparator.js'

/**
 * Generate a markdown report for a single experiment.
 * @param {string} experimentDir
 * @param {object} meta - { task, createdAt }
 * @returns {Promise<string>} Markdown string
 */
export async function generateReport(experimentDir, meta = {}) {
  const results = await loadResults(experimentDir)
  const comparison = buildComparison(results)

  const lines = []

  lines.push(`# Experiment Report`)
  lines.push('')
  lines.push(`**Task:** ${meta.task ?? 'unknown'}`)
  lines.push(`**Date:** ${meta.createdAt ?? new Date().toISOString()}`)
  lines.push(`**Variants tested:** ${results.length}`)
  lines.push(`**Winner:** ${comparison.winner ?? 'N/A'}`)
  lines.push('')
  lines.push('---')
  lines.push('')

  // Summary table
  lines.push('## Summary')
  lines.push('')
  lines.push('| Rank | Variant | Score | Time | Exit | Files Changed | Input Tokens | Output Tokens |')
  lines.push('|------|---------|-------|------|------|---------------|--------------|---------------|')

  for (let i = 0; i < comparison.ranked.length; i++) {
    const r = comparison.ranked[i]
    const rank = i === 0 ? '**1st**' : `${i + 1}`
    const status = r.timedOut ? 'timeout' : String(r.exitCode)
    lines.push(
      `| ${rank} | ${r.variant} | ${r.score}/100 | ${(r.elapsedMs / 1000).toFixed(1)}s | ${status} | ${r.changedFiles.length} | ${r.tokens.input ?? '--'} | ${r.tokens.output ?? '--'} |`
    )
  }

  lines.push('')
  lines.push('---')
  lines.push('')

  // Per-variant detail
  lines.push('## Variant Detail')
  lines.push('')

  for (const result of results) {
    const score = scoreResult(result)
    lines.push(`### ${result.variant} (score: ${score}/100)`)
    lines.push('')

    // CLAUDE.md used
    lines.push('**CLAUDE.md used:**')
    lines.push('')
    lines.push('```markdown')
    lines.push(result.claudeMd?.trim() ?? '')
    lines.push('```')
    lines.push('')

    // Metrics
    lines.push('**Metrics:**')
    lines.push('')
    lines.push(`- Time: ${(result.elapsedMs / 1000).toFixed(1)}s`)
    lines.push(`- Exit code: ${result.exitCode}`)
    lines.push(`- Timed out: ${result.timedOut}`)
    lines.push(`- Files changed: ${result.changedFiles?.join(', ') || 'none'}`)
    lines.push(`- Input tokens: ${result.tokens?.input ?? '--'}`)
    lines.push(`- Output tokens: ${result.tokens?.output ?? '--'}`)
    lines.push('')

    // Output preview (first 800 chars)
    lines.push('**Output (truncated):**')
    lines.push('')
    lines.push('```')
    lines.push((result.output ?? '').slice(0, 800))
    if ((result.output?.length ?? 0) > 800) lines.push('...(truncated)')
    lines.push('```')
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  // Observations section (placeholder for human notes)
  lines.push('## Observations')
  lines.push('')
  lines.push('> Add your notes here after reviewing the results.')
  lines.push('')

  return lines.join('\n')
}

/**
 * Generate a report covering all experiments in the lab directory.
 * @param {string} labDir - Path to .prompt-lab/
 * @returns {Promise<string>} Markdown string
 */
export async function generateFullReport(labDir) {
  const experimentsDir = join(labDir, 'experiments')
  let experiments = []

  try {
    const entries = await readdir(experimentsDir, { withFileTypes: true })
    experiments = entries.filter((e) => e.isDirectory()).map((e) => e.name)
  } catch {
    return '# No experiments found\n\nRun `claude-prompt-lab test` first.\n'
  }

  if (experiments.length === 0) {
    return '# No experiments found\n\nRun `claude-prompt-lab test` first.\n'
  }

  const lines = []
  lines.push('# Claude Prompt Lab — Full Report')
  lines.push('')
  lines.push(`Generated: ${new Date().toISOString()}`)
  lines.push(`Total experiments: ${experiments.length}`)
  lines.push('')
  lines.push('---')
  lines.push('')

  for (const exp of experiments.sort().reverse()) {
    const expDir = join(experimentsDir, exp)
    let meta = {}
    try {
      meta = JSON.parse(await readFile(join(expDir, 'meta.json'), 'utf8'))
    } catch {
      meta = { task: exp, createdAt: 'unknown' }
    }

    lines.push(`## Experiment: ${exp}`)
    lines.push('')
    lines.push(`**Task:** ${meta.task ?? 'unknown'}`)
    lines.push(`**Date:** ${meta.createdAt ?? 'unknown'}`)
    lines.push('')

    const results = await loadResults(expDir)
    if (results.length === 0) {
      lines.push('_No results recorded._')
      lines.push('')
      continue
    }

    const comparison = buildComparison(results)
    lines.push(`**Winner:** ${comparison.winner}`)
    lines.push('')
    lines.push('| Variant | Score | Time | Files Changed |')
    lines.push('|---------|-------|------|---------------|')
    for (const r of comparison.ranked) {
      lines.push(`| ${r.variant} | ${r.score}/100 | ${(r.elapsedMs / 1000).toFixed(1)}s | ${r.changedFiles.length} |`)
    }
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  return lines.join('\n')
}

/**
 * Write a report to a file.
 * @param {string} content
 * @param {string} outputPath
 */
export async function writeReport(content, outputPath) {
  await mkdir(outputPath.replace(/\/[^/]+$/, ''), { recursive: true })
  await writeFile(outputPath, content, 'utf8')
}
