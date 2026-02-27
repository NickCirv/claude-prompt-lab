/**
 * Executes a task against a variant in an isolated temp directory.
 * Shells out to the claude CLI and captures output, timing, and file diffs.
 */

import { mkdir, cp, writeFile, readdir, readFile, rm } from 'fs/promises'
import { existsSync } from 'fs'
import { join, resolve } from 'path'
import { spawnSync } from 'child_process'
import { tmpdir } from 'os'
import { randomUUID } from 'crypto'

const CLAUDE_TIMEOUT_MS = 5 * 60 * 1000 // 5 minutes per variant

/**
 * Run a single variant against the task.
 * @param {object} opts
 * @param {string} opts.task - The task description
 * @param {object} opts.variant - Variant definition { name, claudeMd }
 * @param {string} opts.projectDir - Source project directory to copy
 * @param {string} opts.experimentDir - Where to store outputs
 * @param {boolean} opts.verbose
 * @returns {Promise<object>} Result with metrics and output
 */
export async function runVariant({ task, variant, projectDir, experimentDir, verbose }) {
  const variantDir = join(experimentDir, variant.name)
  const workDir = join(tmpdir(), `cpl-${randomUUID()}`)

  await mkdir(variantDir, { recursive: true })
  await mkdir(workDir, { recursive: true })

  // Copy project files into temp workdir (exclude .git, node_modules, .prompt-lab)
  await copyProject(projectDir, workDir)

  // Write the variant's CLAUDE.md
  const claudeMdContent = variant.claudeMd(task)
  await writeFile(join(workDir, 'CLAUDE.md'), claudeMdContent, 'utf8')

  const startTime = Date.now()
  let claudeOutput = ''
  let exitCode = 0
  let timedOut = false

  try {
    const result = spawnSync(
      'claude',
      [
        '--dangerously-skip-permissions',
        '--print',
        task,
      ],
      {
        cwd: workDir,
        encoding: 'utf8',
        timeout: CLAUDE_TIMEOUT_MS,
        maxBuffer: 10 * 1024 * 1024, // 10MB
        env: { ...process.env },
      }
    )

    claudeOutput = (result.stdout || '') + (result.stderr || '')
    exitCode = result.status ?? 1

    if (result.error?.code === 'ETIMEDOUT') {
      timedOut = true
      exitCode = -1
    }
  } catch (err) {
    claudeOutput = `Runner error: ${err.message}`
    exitCode = 1
  }

  const elapsedMs = Date.now() - startTime

  // Capture which files changed
  const changedFiles = await detectChangedFiles(projectDir, workDir)

  // Extract token estimate from output (claude CLI prints usage)
  const tokens = extractTokens(claudeOutput)

  // Save outputs
  await writeFile(join(variantDir, 'output.txt'), claudeOutput, 'utf8')
  await writeFile(join(variantDir, 'CLAUDE.md'), claudeMdContent, 'utf8')
  await writeFile(
    join(variantDir, 'metrics.json'),
    JSON.stringify({ elapsedMs, exitCode, timedOut, tokens, changedFiles }, null, 2),
    'utf8'
  )

  // Save diffs for changed files
  for (const file of changedFiles) {
    const original = await safeReadFile(join(projectDir, file))
    const modified = await safeReadFile(join(workDir, file))
    if (original !== modified) {
      await writeFile(join(variantDir, `diff-${file.replace(/\//g, '_')}.patch`), buildPatch(file, original, modified), 'utf8')
    }
  }

  // Cleanup temp workdir
  await rm(workDir, { recursive: true, force: true })

  if (verbose) {
    process.stderr.write(`  [${variant.name}] done in ${(elapsedMs / 1000).toFixed(1)}s, exit=${exitCode}, files=${changedFiles.length}\n`)
  }

  return {
    variant: variant.name,
    elapsedMs,
    exitCode,
    timedOut,
    tokens,
    changedFiles,
    output: claudeOutput,
    variantDir,
  }
}

/**
 * Copy project files into a temp directory, skipping common noise.
 */
async function copyProject(src, dest) {
  const SKIP = new Set(['.git', 'node_modules', '.prompt-lab', '.next', 'dist', 'build', '.cache'])

  if (!existsSync(src)) return

  const entries = await readdir(src, { withFileTypes: true })
  for (const entry of entries) {
    if (SKIP.has(entry.name)) continue
    const srcPath = join(src, entry.name)
    const destPath = join(dest, entry.name)
    await cp(srcPath, destPath, { recursive: true })
  }
}

/**
 * Compare files between original project and modified workdir.
 * Returns list of relative file paths that differ.
 */
async function detectChangedFiles(originalDir, modifiedDir) {
  const changed = []

  async function walk(relDir) {
    const absModified = join(modifiedDir, relDir)
    let entries
    try {
      entries = await readdir(absModified, { withFileTypes: true })
    } catch {
      return
    }

    const SKIP = new Set(['.git', 'node_modules', 'CLAUDE.md', '.prompt-lab'])
    for (const entry of entries) {
      if (SKIP.has(entry.name)) continue
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name
      if (entry.isDirectory()) {
        await walk(rel)
      } else {
        const orig = await safeReadFile(join(originalDir, rel))
        const mod = await safeReadFile(join(modifiedDir, rel))
        if (orig !== mod) changed.push(rel)
      }
    }
  }

  await walk('')
  return changed
}

async function safeReadFile(filePath) {
  try {
    return await readFile(filePath, 'utf8')
  } catch {
    return null
  }
}

/**
 * Extract approximate token counts from claude CLI output.
 * Claude CLI prints "Tokens: X input, Y output" in stderr.
 */
function extractTokens(output) {
  const inputMatch = output.match(/(\d[\d,]+)\s+input\s+token/i)
  const outputMatch = output.match(/(\d[\d,]+)\s+output\s+token/i)
  return {
    input: inputMatch ? parseInt(inputMatch[1].replace(/,/g, ''), 10) : null,
    output: outputMatch ? parseInt(outputMatch[1].replace(/,/g, ''), 10) : null,
  }
}

/**
 * Build a simple unified-diff-style patch string.
 */
function buildPatch(filename, original, modified) {
  const origLines = (original ?? '').split('\n')
  const modLines = (modified ?? '').split('\n')

  const lines = [
    `--- a/${filename}`,
    `+++ b/${filename}`,
  ]

  // Simple line-by-line diff (not LCS — good enough for display)
  const maxLen = Math.max(origLines.length, modLines.length)
  for (let i = 0; i < maxLen; i++) {
    const o = origLines[i]
    const m = modLines[i]
    if (o === undefined) {
      lines.push(`+ ${m}`)
    } else if (m === undefined) {
      lines.push(`- ${o}`)
    } else if (o !== m) {
      lines.push(`- ${o}`)
      lines.push(`+ ${m}`)
    }
  }

  return lines.join('\n') + '\n'
}
