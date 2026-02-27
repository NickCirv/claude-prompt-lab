/**
 * Built-in prompt variant strategies for claude-prompt-lab.
 * Each variant defines a different CLAUDE.md approach for the same task.
 */

import { readdir, readFile } from 'fs/promises'
import { join } from 'path'

export const BUILT_IN_VARIANTS = {
  minimal: {
    name: 'minimal',
    description: 'Bare CLAUDE.md with just the task — no noise, no rules',
    claudeMd: (task) => `# Task\n\n${task}\n`,
  },

  structured: {
    name: 'structured',
    description: 'Detailed rules, constraints, and examples',
    claudeMd: (task) => `# Instructions

## Task
${task}

## Rules
- Write clean, readable code
- Handle errors on every code path
- Use immutable patterns — never mutate state
- Files should be under 400 lines
- Remove all console.log statements
- No hardcoded secrets or values

## Constraints
- Match the existing code style in the project
- Do not introduce new dependencies unless strictly necessary
- All public functions must have JSDoc comments

## Quality Bar
Before completing, verify:
- [ ] No lint errors
- [ ] Error handling on every async call
- [ ] Edge cases considered
`,
  },

  persona: {
    name: 'persona',
    description: '"You are a senior engineer" role-based prompt',
    claudeMd: (task) => `# Role

You are a senior software engineer with 15 years of experience. You write production-grade code that is maintainable, efficient, and secure. You have a strong opinion about code quality and you enforce it.

## Your Task
${task}

## How You Work
- You think before you type. You read existing code before changing it.
- You write the simplest solution that works correctly.
- You never leave technical debt. If you touch a file, you leave it better than you found it.
- You catch bugs before they ship. You think about edge cases.
- You communicate clearly — your code is self-documenting.
`,
  },

  terse: {
    name: 'terse',
    description: 'Ultra-short one-liner instruction style',
    claudeMd: (task) => `Do this: ${task}. Clean code. No logs. Ship it.\n`,
  },

  chain_of_thought: {
    name: 'chain_of_thought',
    description: 'Forces step-by-step reasoning before implementation',
    claudeMd: (task) => `# Task
${task}

## Required Process
Before writing any code, you MUST:
1. Describe the current state of the codebase relevant to this task (1-2 sentences)
2. List the files you will need to read or modify
3. Describe your approach in plain English
4. Identify 2-3 potential edge cases or risks
5. Then implement

Do not skip any step.
`,
  },
}

/**
 * Returns an array of N variant objects (built-in cycling if needed).
 * @param {number} count
 * @param {Array} customVariants
 */
export function resolveVariants(count, customVariants = []) {
  const all = [...Object.values(BUILT_IN_VARIANTS), ...customVariants]
  return all.slice(0, count)
}

/**
 * Load variant definitions from a .prompt-lab/variants/ directory.
 * @param {string} labDir
 */
export async function loadUserVariants(labDir) {
  const variantsDir = join(labDir, 'variants')
  let files = []

  try {
    files = await readdir(variantsDir)
  } catch {
    return []
  }

  const variants = []
  for (const file of files.filter((f) => f.endsWith('.md'))) {
    const name = file.replace('.md', '')
    const content = await readFile(join(variantsDir, file), 'utf8')
    variants.push({
      name,
      description: `Custom variant: ${name}`,
      claudeMd: () => content,
    })
  }

  return variants
}
