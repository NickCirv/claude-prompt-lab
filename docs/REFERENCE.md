# claude-prompt-lab — implementation reference

Source revision: `84047f31828a361c04e8fc740d70b0e3a4b986d9`. This reference records source declarations; it is not a transcript of a successful run.

## Entrypoint and runtime

[package.json](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/package.json) declares `bin/lab.js`. Node.js `>=20` and npm.

Executable mapping: `claude-prompt-lab` → `./bin/lab.js`.

## Supported workflow

Variant definitions; isolated project copies; change/token observations; comparison and Markdown reports.

Experiments invoke Claude and can consume model usage. The comparison score is a heuristic, not a controlled benchmark; copied projects may still contain sensitive data. Inspect copies and prompts before running.

## Declared command interface

Options belong to the preceding command in the linked source; they are not necessarily global.

| Kind | Declaration | Source description | Source |
| --- | --- | --- | --- |
| command | `init` | Scaffold the .prompt-lab/ directory with sample variants | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |
| command | `test <task>` | Run the task against N variants and capture results | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |
| option | `-v, --variants <n>` | Number of variants to test | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |
| option | `-p, --project <path>` | Project directory to test against | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |
| option | `--verbose` | Show per-variant progress | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |
| command | `compare [experiment]` | Side-by-side comparison of the latest (or named) experiment | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |
| command | `report [experiment]` | Generate a markdown report of all experiments (or one named experiment) | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |
| option | `-o, --output <path>` | Output file path | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |
| command | `list` | List all experiments | [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) |

## Option defaults

These are literal defaults or parsers declared by the command builder; flags belong to their command as shown above.

| Option | Declared default / parser |
| --- | --- |
| `-v, --variants <n>` | `'3'` |
| `-p, --project <path>` | `'.'` |
| `--verbose` | `false` |
| `-o, --output <path>` | `join(LAB_DIR, 'report.md'` |

## Package scripts

| Script | Exact command |
| --- | --- |
| `test` | `node --test` |

## Implementation sources

[src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js).

## Verification boundary

No repository code, tests, network operation, hook installer or migration was executed for this review. Source inspection supports the documented interface; runtime correctness and external-service compatibility remain unverified.
