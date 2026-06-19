<div align="center">

# claude-prompt-lab

**A/B test CLAUDE.md instruction styles against your real codebase — measure which prompt actually produces better code.**

[![License: MIT](https://img.shields.io/badge/License-MIT-0B0A09?style=flat-square&logo=opensourceinitiative&logoColor=white)](LICENSE)
[![Node >=18](https://img.shields.io/badge/node-%3E%3D18-0B0A09?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)

</div>

## Install

```bash
npx github:NickCirv/claude-prompt-lab init
```

Requires the [`claude` CLI](https://claude.ai/code) to be installed and authenticated.

## Usage

```bash
# 1. Scaffold .prompt-lab/ with built-in variants
npx github:NickCirv/claude-prompt-lab init

# 2. Run a task across 3 prompt variants
npx github:NickCirv/claude-prompt-lab test "refactor the auth module to use async/await" --variants 3

# 3. Compare results side-by-side
npx github:NickCirv/claude-prompt-lab compare

# 4. Generate a markdown report
npx github:NickCirv/claude-prompt-lab report
```

| Flag | Description |
|------|-------------|
| `--variants <n>` | Number of variants to test (default: 3) |
| `--project <path>` | Project directory to test against (default: `.`) |
| `--verbose` | Show per-variant progress |
| `--output <path>` | Report output path (default: `.prompt-lab/report.md`) |

## What it does

Runs the same task in isolated temp directories, each with a different CLAUDE.md, then scores each variant on exit code, speed, files changed, and token usage. Five built-in styles ship out of the box — `minimal`, `structured`, `persona`, `terse`, and `chain_of_thought` — and you can drop any `.md` file into `.prompt-lab/variants/` to add your own.

Results land in `.prompt-lab/experiments/<timestamp>/` with full diffs, metrics JSON, and stdout capture per variant.

---

<sub>Requires chalk · commander · Node >=18 · MIT · by <a href="https://github.com/NickCirv">NickCirv</a></sub>
