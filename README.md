![Nicholas Ashkar — claude-prompt-lab](assets/nicholas-ashkar/banner.png)

# claude-prompt-lab

Runs prompt variants against copied project directories and compares their resulting changes.






<a id="usage"></a>

<a id="1-scaffold-prompt-lab-with-built-in-variants"></a>

<a id="2-run-a-task-across-3-prompt-variants"></a>

<a id="3-compare-results-side-by-side"></a>

<a id="4-generate-a-markdown-report"></a>

## What it does

- Variant definitions.
- Isolated project copies.
- Change/token observations.
- Comparison and Markdown reports.


<a id="install"></a>

## Quickstart

Prerequisites: Node.js `>=20` and npm. The checkout below pins the source used for this documentation.

```sh
git clone https://github.com/NickCirv/claude-prompt-lab.git
cd claude-prompt-lab
git checkout 84047f31828a361c04e8fc740d70b0e3a4b986d9
npm install
node bin/lab.js list
```

**Expected behavior (illustrative, not captured):** Lists saved experiments; no model call is needed to list existing results.

Examples are source-inspected, **not runtime-tested**. See the research record for verification gaps.

## Boundaries and data

Experiments invoke Claude and can consume model usage. The comparison score is a heuristic, not a controlled benchmark; copied projects may still contain sensitive data. Inspect copies and prompts before running.

## Development

The manifest defines `npm test` as:

```sh
node --test
```

The captured suite is a smoke check, not end-to-end behavior coverage. Examples include “entry is valid JavaScript”. Tests were not run for this documentation revision.

See [implementation and command reference](docs/REFERENCE.md) for the package scripts and inspected interfaces, and [research record](docs/RESEARCH.md) for the pinned source, document decisions and unresolved checks.

## License and contact

See [LICENSE](LICENSE) for the original terms and attribution. Legal text is unchanged.

[Nicholas Ashkar](https://nicholashkar.com/) · [Discuss a project](https://nicholashkar.com/#oxblood-contact)
