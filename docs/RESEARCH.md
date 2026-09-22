# claude-prompt-lab — documentation research

Reviewed 21 September 2026. Public GitHub source only.

## Revision and scope

- Commit: [`84047f31828a361c04e8fc740d70b0e3a4b986d9`](https://github.com/NickCirv/claude-prompt-lab/commit/84047f31828a361c04e8fc740d70b0e3a4b986d9).
- Tree: `d27ff915372e9a86e903bdccb911db7067fe8b91`; truncated: `false`.
- Capture: 11 of 11 eligible text files; all eligible text files.
- Method: package and entrypoint inspection, implementation-interface review, targeted behavior/limitation inspection, and test-source review. This is not an exhaustive correctness or security audit.
- Commands run against repository code: **none**. External services, deployment and npm publication were not verified.

## Claim and evidence map

| Documentation claim | Pinned evidence | Assessment |
| --- | --- | --- |
| Runtime, executable and development commands | [package.json](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/package.json) | Source declaration inspected; runtime unverified |
| Runs prompt variants against copied project directories and compares their resulting changes. | [bin/lab.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/bin/lab.js) · [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) | Implementation interfaces inspected; behavior not executed |
| Variant definitions; isolated project copies; change/token observations; comparison and Markdown reports. | [bin/lab.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/bin/lab.js), [src/comparator.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/comparator.js), [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js), [src/reporter.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/reporter.js), [src/runner.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/runner.js), [src/variants.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/variants.js) | Source-backed scope, not a test result |
| Experiments invoke Claude and can consume model usage. The comparison score is a heuristic, not a controlled benchmark; copied projects may still contain sensitive data. Inspect copies and prompts before running. | [bin/lab.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/bin/lab.js), [src/comparator.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/comparator.js), [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js), [src/reporter.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/reporter.js), [src/runner.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/runner.js), [src/variants.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/variants.js) | Material limits documented; service compatibility remains open |
| Existing checks | [test/smoke.test.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/test/smoke.test.js) | Test source read; no passing-run claim |

## Documentation inventory and disposition

| Existing document | Decision |
| --- | --- |
| [README.md](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/README.md) | Rewritten with source-specific purpose, direct checkout setup, limitations and verification status. Old section fragments retained where practical. |

Added `docs/REFERENCE.md` for the observed implementation and command surface, and this research record. Protected license and attribution files remain in their original locations without edits. No source or product UI was changed.

## Quality dimensions

| Dimension | Status | Evidence / next step |
| --- | --- | --- |
| Pinned provenance | Verified | Captured commit, tree and per-file hashes recorded below |
| Interface documentation | Partially verified | Source inspection only; run clean-checkout quickstart |
| Runtime behavior | Unverified | No repository execution in this review |
| Test results | Unverified | Existing tests were not run |
| Deployment / package availability | Unverified | No remote publish or live-service check |
| Visual / link checks | Unverified | Portfolio renderer and independent QA are separate from this authoring step |

## Unresolved issues

Experiments invoke Claude and can consume model usage. The comparison score is a heuristic, not a controlled benchmark; copied projects may still contain sensitive data. Inspect copies and prompts before running.

## Captured source inventory

This lists captured provenance, not a claim that every line received a full audit. Binary/generated/excluded files are outside the eligible text capture.

| File | SHA-256 | Bytes |
| --- | --- | --- |
| [LICENSE](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/LICENSE) | `8edf13ba2a2e443fa49e42493414f6952a4a14b6c407983a7c95162ab37f6265` | 1065 |
| [README.md](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/README.md) | `82d99a10da8bfd0641badbc3a531dfd6ac41c786e0f9178bad473a135216d053` | 1943 |
| [package.json](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/package.json) | `6d93a529a92e7e0385d70828c007b3c7b0ba23a910655404c6fe70e658256b6f` | 645 |
| [.github/workflows/ci.yml](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/.github/workflows/ci.yml) | `e818f4e6bd805f798665dbbf04964d02f12fc59dd7f18903ad63d26d374ae3f0` | 380 |
| [bin/lab.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/bin/lab.js) | `e98e4e30550660c9193a905ebb68bb238dda44859094931a84573df6fe1d4e2e` | 90 |
| [src/comparator.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/comparator.js) | `3c4d6923d4caed57d59423d1f448ece21e0e6229ac75148d0ada229406ab17e6` | 5009 |
| [src/index.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/index.js) | `adb15f41ac5d31d791eb5e72f5b5e3090527e09991e808a360c8ca79a2548db0` | 10150 |
| [src/reporter.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/reporter.js) | `727987899c3209b14abb7a31a76d759b5776c7cf2ee8a8b78a4f969bf2f25ebb` | 5486 |
| [src/runner.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/runner.js) | `64633a89f76062e86c1c195274947caeb4a17e60c43f1cf2b0bff5d787bc25df` | 6343 |
| [src/variants.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/src/variants.js) | `ca06d72dc9702f9971fe07ba92072610f529707fb05eaaa0a4103348b4ea8b94` | 3451 |
| [test/smoke.test.js](https://github.com/NickCirv/claude-prompt-lab/blob/84047f31828a361c04e8fc740d70b0e3a4b986d9/test/smoke.test.js) | `02ed0e757e535a4060f24c36bd66aef605f2044377c79c4d1c862224b2497c64` | 340 |
