/**
 * claude-prompt-lab CLI entry point.
 * A/B test prompts against your codebase using Claude Code.
 */

import { Command } from 'commander'
import chalk from 'chalk'
import { mkdir, writeFile, readFile } from 'fs/promises'
import { existsSync } from 'fs'
import { join, resolve } from 'path'

import { BUILT_IN_VARIANTS, resolveVariants, loadUserVariants } from './variants.js'
import { runVariant } from './runner.js'
import { loadResults, printComparison } from './comparator.js'
import { generateReport, generateFullReport, writeReport } from './reporter.js'

const LAB_DIR = '.prompt-lab'
const EXPERIMENTS_DIR = join(LAB_DIR, 'experiments')

export function createCLI(argv) {
  const program = new Command()

  program
    .name('claude-prompt-lab')
    .description('A/B test prompts against your codebase')
    .version('0.1.0')

  // ─── init ────────────────────────────────────────────────────────────────
  program
    .command('init')
    .description('Scaffold the .prompt-lab/ directory with sample variants')
    .action(async () => {
      try {
        await initLab()
      } catch (err) {
        console.error(chalk.red(`Error: ${err.message}`))
        process.exit(1)
      }
    })

  // ─── test ────────────────────────────────────────────────────────────────
  program
    .command('test <task>')
    .description('Run the task against N variants and capture results')
    .option('-v, --variants <n>', 'Number of variants to test', '3')
    .option('-p, --project <path>', 'Project directory to test against', '.')
    .option('--verbose', 'Show per-variant progress', false)
    .action(async (task, opts) => {
      try {
        await runTest({ task, variantCount: parseInt(opts.variants, 10), projectPath: opts.project, verbose: opts.verbose })
      } catch (err) {
        console.error(chalk.red(`Error: ${err.message}`))
        process.exit(1)
      }
    })

  // ─── compare ─────────────────────────────────────────────────────────────
  program
    .command('compare [experiment]')
    .description('Side-by-side comparison of the latest (or named) experiment')
    .action(async (experiment) => {
      try {
        await compareExperiment(experiment)
      } catch (err) {
        console.error(chalk.red(`Error: ${err.message}`))
        process.exit(1)
      }
    })

  // ─── report ──────────────────────────────────────────────────────────────
  program
    .command('report [experiment]')
    .description('Generate a markdown report of all experiments (or one named experiment)')
    .option('-o, --output <path>', 'Output file path', join(LAB_DIR, 'report.md'))
    .action(async (experiment, opts) => {
      try {
        await buildReport({ experiment, output: opts.output })
      } catch (err) {
        console.error(chalk.red(`Error: ${err.message}`))
        process.exit(1)
      }
    })

  // ─── list ─────────────────────────────────────────────────────────────────
  program
    .command('list')
    .description('List all experiments')
    .action(async () => {
      try {
        await listExperiments()
      } catch (err) {
        console.error(chalk.red(`Error: ${err.message}`))
        process.exit(1)
      }
    })

  program.parse(argv)
}

// ─── Command implementations ─────────────────────────────────────────────────

async function initLab() {
  const dirs = [
    LAB_DIR,
    EXPERIMENTS_DIR,
    join(LAB_DIR, 'variants'),
  ]

  for (const d of dirs) {
    await mkdir(d, { recursive: true })
  }

  // Write sample custom variant
  const sampleVariant = `# Custom Variant: careful

You are meticulous. Before writing any code:
1. Read every file you will touch
2. Understand the full impact of your change
3. Write the minimal change that solves the task
4. Verify your change doesn't break anything obvious

Task: {{task}}
`
  const variantPath = join(LAB_DIR, 'variants', 'careful.md')
  if (!existsSync(variantPath)) {
    await writeFile(variantPath, sampleVariant, 'utf8')
  }

  // Write .gitignore for the lab dir
  const gitignorePath = join(LAB_DIR, '.gitignore')
  if (!existsSync(gitignorePath)) {
    await writeFile(gitignorePath, 'experiments/\nreport.md\n', 'utf8')
  }

  console.log(chalk.green('Initialized .prompt-lab/'))
  console.log('')
  console.log('  Directories created:')
  for (const d of dirs) {
    console.log(chalk.dim(`    ${d}/`))
  }
  console.log('')
  console.log('  Built-in variants:')
  for (const [key, v] of Object.entries(BUILT_IN_VARIANTS)) {
    console.log(chalk.dim(`    ${key.padEnd(20)} ${v.description}`))
  }
  console.log('')
  console.log(`  Custom variants: ${join(LAB_DIR, 'variants/')}`)
  console.log('')
  console.log('Next: ' + chalk.cyan('claude-prompt-lab test "refactor auth module" --variants 3'))
}

async function runTest({ task, variantCount, projectPath, verbose }) {
  const projectDir = resolve(projectPath)

  if (!existsSync(projectDir)) {
    throw new Error(`Project directory not found: ${projectDir}`)
  }

  // Load user variants from .prompt-lab/variants/
  const userVariants = existsSync(LAB_DIR) ? await loadUserVariants(LAB_DIR) : []
  const variants = resolveVariants(variantCount, userVariants)

  if (variants.length === 0) {
    throw new Error('No variants available. Run `claude-prompt-lab init` first.')
  }

  // Create experiment directory
  const expId = `${Date.now()}-${task.slice(0, 40).replace(/[^a-z0-9]/gi, '-').toLowerCase()}`
  const experimentDir = join(EXPERIMENTS_DIR, expId)
  await mkdir(experimentDir, { recursive: true })

  // Write meta
  await writeFile(
    join(experimentDir, 'meta.json'),
    JSON.stringify({ task, createdAt: new Date().toISOString(), projectDir, variantCount }, null, 2),
    'utf8'
  )

  console.log()
  console.log(chalk.bold.cyan('claude-prompt-lab') + chalk.dim(` v0.1.0`))
  console.log()
  console.log(chalk.bold('Task:    ') + task)
  console.log(chalk.bold('Project: ') + projectDir)
  console.log(chalk.bold('Variants: ') + variants.map((v) => chalk.cyan(v.name)).join(', '))
  console.log()

  const results = []

  for (const variant of variants) {
    process.stdout.write(chalk.dim(`  Running ${variant.name}...`))
    const result = await runVariant({ task, variant, projectDir, experimentDir, verbose })
    results.push(result)
    const statusIcon = result.exitCode === 0 ? chalk.green('done') : chalk.red('failed')
    process.stdout.write(`\r  ${chalk.cyan(variant.name.padEnd(20))} ${statusIcon} ${chalk.dim(`(${(result.elapsedMs / 1000).toFixed(1)}s)`)}\n`)
  }

  console.log()
  printComparison(results)

  console.log(chalk.dim(`  Experiment saved to: ${experimentDir}`))
  console.log(chalk.dim(`  Run 'claude-prompt-lab report' to generate a markdown report.`))
  console.log()
}

async function compareExperiment(experimentName) {
  const expDir = await resolveExperimentDir(experimentName)
  const results = await loadResults(expDir)

  if (results.length === 0) {
    console.log(chalk.yellow('No results found in this experiment.'))
    return
  }

  printComparison(results)
}

async function buildReport({ experiment, output }) {
  let content

  if (experiment) {
    const expDir = await resolveExperimentDir(experiment)
    let meta = {}
    try {
      meta = JSON.parse(await readFile(join(expDir, 'meta.json'), 'utf8'))
    } catch {
      // ignore
    }
    content = await generateReport(expDir, meta)
  } else {
    content = await generateFullReport(LAB_DIR)
  }

  await writeReport(content, output)
  console.log(chalk.green(`Report written to: ${output}`))
}

async function listExperiments() {
  const { readdir } = await import('fs/promises')

  if (!existsSync(EXPERIMENTS_DIR)) {
    console.log(chalk.yellow('No experiments yet. Run `claude-prompt-lab test` first.'))
    return
  }

  const entries = await readdir(EXPERIMENTS_DIR, { withFileTypes: true })
  const dirs = entries.filter((e) => e.isDirectory()).sort().reverse()

  if (dirs.length === 0) {
    console.log(chalk.yellow('No experiments yet.'))
    return
  }

  console.log()
  console.log(chalk.bold.cyan(`  Experiments (${dirs.length})`))
  console.log()

  for (const dir of dirs) {
    let meta = {}
    try {
      meta = JSON.parse(await readFile(join(EXPERIMENTS_DIR, dir.name, 'meta.json'), 'utf8'))
    } catch {
      // ignore
    }
    console.log(`  ${chalk.cyan(dir.name)}`)
    if (meta.task) console.log(chalk.dim(`    Task: ${meta.task}`))
    if (meta.createdAt) console.log(chalk.dim(`    Date: ${meta.createdAt}`))
    console.log()
  }
}

/**
 * Resolve the full path to an experiment directory.
 * If no name given, uses the most recent experiment.
 */
async function resolveExperimentDir(experimentName) {
  const { readdir } = await import('fs/promises')

  if (!existsSync(EXPERIMENTS_DIR)) {
    throw new Error('No experiments directory found. Run `claude-prompt-lab test` first.')
  }

  if (experimentName) {
    const expDir = join(EXPERIMENTS_DIR, experimentName)
    if (!existsSync(expDir)) {
      throw new Error(`Experiment not found: ${experimentName}`)
    }
    return expDir
  }

  // Latest
  const entries = await readdir(EXPERIMENTS_DIR, { withFileTypes: true })
  const dirs = entries.filter((e) => e.isDirectory()).sort()

  if (dirs.length === 0) {
    throw new Error('No experiments found. Run `claude-prompt-lab test` first.')
  }

  return join(EXPERIMENTS_DIR, dirs[dirs.length - 1].name)
}
