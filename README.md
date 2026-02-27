# claude-prompt-lab

![claude-prompt-lab banner](./banner.svg)

A/B test prompts against your codebase. Run the same task with different CLAUDE.md instruction styles, compare outputs side-by-side.

---

## Why

The way you write your CLAUDE.md changes everything. A minimal one-liner produces different code than a structured ruleset. A persona prompt behaves differently than chain-of-thought forcing. This tool lets you measure the difference.

---

## Install

```bash
npm install -g claude-prompt-lab
# or use directly with npx
npx claude-prompt-lab init
```

Requires the `claude` CLI to be installed and authenticated.

---

## Usage

### 1. Initialize

```bash
npx claude-prompt-lab init
```

Creates `.prompt-lab/` in your project with built-in variants and a sample custom variant.

### 2. Run a test

```bash
npx claude-prompt-lab test "refactor the auth module to use async/await" --variants 3
```

Options:
- `--variants <n>` — how many variants to test (default: 3)
- `--project <path>` — which project directory to copy (default: `.`)
- `--verbose` — show per-variant progress

Each variant runs in an isolated temp directory with its own CLAUDE.md. Results are saved to `.prompt-lab/experiments/`.

### 3. Compare

```bash
npx claude-prompt-lab compare
```

Side-by-side terminal table showing score, time, exit code, files changed, and token usage.

### 4. Generate a report

```bash
npx claude-prompt-lab report
```

Outputs `.prompt-lab/report.md` — a full markdown report with metrics, variant CLAUDE.md used, and output previews.

### 5. List experiments

```bash
npx claude-prompt-lab list
```

---

## Built-in Variants

| Variant | Style |
|---------|-------|
| `minimal` | Bare CLAUDE.md with just the task |
| `structured` | Detailed rules, constraints, quality checklist |
| `persona` | "You are a senior engineer with 15 years of experience" |
| `terse` | One-liner: "Do this. Clean code. Ship it." |
| `chain_of_thought` | Forces step-by-step reasoning before any code |

---

## Custom Variants

Add `.md` files to `.prompt-lab/variants/`. Each file becomes a variant. Use `{{task}}` as a placeholder if you want the task injected.

```
.prompt-lab/
  variants/
    careful.md      ← your custom variant
    aggressive.md   ← another one
```

---

## How It Works

1. Creates an isolated temp directory per variant
2. Copies your project files (excluding `.git`, `node_modules`, `.prompt-lab`)
3. Writes the variant's CLAUDE.md to the temp directory
4. Runs `claude --dangerously-skip-permissions --print <task>` in that directory
5. Captures: stdout/stderr, exit code, wall time, files changed, token counts
6. Scores each variant on a 0-100 heuristic (exit code, speed, activity, token efficiency)
7. Saves all outputs to `.prompt-lab/experiments/<timestamp>/`

---

## Scoring Heuristics

The score (0-100) is based on:

- **Exit code** — clean exit = +20, failure = -20
- **Timeout** — -30 if timed out (5min limit)
- **Files changed** — some activity expected
- **Speed** — under 60s = +10, over 180s = -10
- **Output length** — too short = suspicious
- **Token efficiency** — lower input tokens for same task = better prompt

---

## Output Structure

```
.prompt-lab/
  experiments/
    1709123456789-refactor-auth/
      meta.json
      minimal/
        CLAUDE.md
        output.txt
        metrics.json
        diff-src_auth.js.patch
      structured/
        ...
      persona/
        ...
  variants/
    careful.md
  report.md
  .gitignore
```

---

## License

MIT
