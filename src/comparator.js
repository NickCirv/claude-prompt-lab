/**
 * Side-by-side comparison of experiment results.
 * Produces structured comparison data and a terminal table.
 */

import { readFile } from 'fs/promises'
import { join } from 'path'
import chalk from 'chalk'

/**
 * Load all variant results from an experiment directory.
 * @param {string} experimentDir
 * @returns {Promise<Array>} Array of result objects
 */
export async function loadResults(experimentDir) {
  const { readdir } = await import('fs/promises')
  const entries = await readdir(experimentDir, { withFileTypes: true })
  const results = []

  for (const entry of entries.filter((e) => e.isDirectory())) {
    const variantDir = join(experimentDir, entry.name)
    try {
      const metrics = JSON.parse(await readFile(join(variantDir, 'metrics.json'), 'utf8'))
      const output = await readFile(join(variantDir, 'output.txt'), 'utf8')
      const claudeMd = await readFile(join(variantDir, 'CLAUDE.md'), 'utf8')
      results.push({
        variant: entry.name,
        variantDir,
        output,
        claudeMd,
        ...metrics,
      })
    } catch {
      // Partial/corrupted result — skip
    }
  }

  return results.sort((a, b) => a.variant.localeCompare(b.variant))
}

/**
 * Compute quality indicators for a result.
 * Returns a score 0-100 based on heuristics.
 */
export function scoreResult(result) {
  let score = 50 // baseline

  // Exit code
  if (result.exitCode === 0) score += 20
  else score -= 20

  // Timed out
  if (result.timedOut) score -= 30

  // Files changed (some signal of activity)
  if (result.changedFiles?.length > 0) score += 10
  if (result.changedFiles?.length > 5) score += 5

  // Speed bonus: under 60s is fast
  if (result.elapsedMs < 60_000) score += 10
  else if (result.elapsedMs > 180_000) score -= 10

  // Output length (too short = suspicious)
  if (result.output?.length > 200) score += 5
  if (result.output?.length < 50) score -= 10

  // Token efficiency: lower input tokens for same task = better prompt
  if (result.tokens?.input && result.tokens.input < 5000) score += 5

  return Math.max(0, Math.min(100, score))
}

/**
 * Print a terminal comparison table for all results.
 * @param {Array} results
 */
export function printComparison(results) {
  if (results.length === 0) {
    console.log(chalk.yellow('No results to compare.'))
    return
  }

  const COL_WIDTH = 18
  const header = [
    'Variant'.padEnd(COL_WIDTH),
    'Score'.padEnd(8),
    'Time'.padEnd(10),
    'Exit'.padEnd(6),
    'Files'.padEnd(7),
    'In Tok'.padEnd(8),
    'Out Tok'.padEnd(8),
  ].join(' ')

  console.log()
  console.log(chalk.bold.cyan('  Comparison'))
  console.log(chalk.dim('  ' + '─'.repeat(header.length)))
  console.log(chalk.dim('  ') + chalk.bold(header))
  console.log(chalk.dim('  ' + '─'.repeat(header.length)))

  const scored = results.map((r) => ({ ...r, score: scoreResult(r) }))
  scored.sort((a, b) => b.score - a.score)

  for (const r of scored) {
    const isWinner = r === scored[0]
    const score = r.score
    const scoreStr = scoreColor(score, `${score}/100`).padEnd(8)
    const timeStr = `${(r.elapsedMs / 1000).toFixed(1)}s`.padEnd(10)
    const exitStr = (r.exitCode === 0 ? chalk.green('0') : chalk.red(String(r.exitCode))).padEnd(6)
    const filesStr = String(r.changedFiles?.length ?? 0).padEnd(7)
    const inTok = String(r.tokens?.input ?? '--').padEnd(8)
    const outTok = String(r.tokens?.output ?? '--').padEnd(8)
    const nameStr = (isWinner ? chalk.bold.white : chalk.white)(r.variant.padEnd(COL_WIDTH))
    const prefix = isWinner ? chalk.yellow('  ★ ') : '    '

    console.log(`${prefix}${nameStr} ${scoreStr} ${timeStr} ${exitStr} ${filesStr} ${inTok} ${outTok}`)
  }

  console.log(chalk.dim('  ' + '─'.repeat(header.length)))
  console.log()

  // Winner callout
  const winner = scored[0]
  console.log(chalk.bold(`  Winner: `) + chalk.yellow(winner.variant) + chalk.dim(` (score: ${winner.score}/100)`))
  console.log()

  // Output previews
  console.log(chalk.bold.cyan('  Output Previews'))
  for (const r of results) {
    console.log(chalk.dim(`\n  ── ${r.variant} ──`))
    const preview = r.output?.slice(0, 400).replace(/\n/g, '\n  ') ?? '(no output)'
    console.log(`  ${chalk.dim(preview)}${r.output?.length > 400 ? chalk.dim('...') : ''}`)
  }

  console.log()
}

function scoreColor(score, text) {
  if (score >= 75) return chalk.green(text)
  if (score >= 50) return chalk.yellow(text)
  return chalk.red(text)
}

/**
 * Return structured comparison as a plain object (for reporter).
 */
export function buildComparison(results) {
  const scored = results.map((r) => ({ ...r, score: scoreResult(r) }))
  scored.sort((a, b) => b.score - a.score)

  return {
    winner: scored[0]?.variant ?? null,
    ranked: scored.map((r) => ({
      variant: r.variant,
      score: r.score,
      elapsedMs: r.elapsedMs,
      exitCode: r.exitCode,
      timedOut: r.timedOut,
      changedFiles: r.changedFiles ?? [],
      tokens: r.tokens ?? {},
    })),
  }
}
