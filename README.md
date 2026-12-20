# @farryq/jsonldiff

[![npm version](https://img.shields.io/npm/v/@farryq/jsonldiff.svg)](https://www.npmjs.com/package/@farryq/jsonldiff)
[![CI](https://github.com/farryq/jsonldiff/actions/workflows/ci.yml/badge.svg)](https://github.com/farryq/jsonldiff/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency keyed JSONL diff CLI for AI eval datasets & prediction logs.

## Quick Start

```bash
npx @farryq/jsonldiff --demo
npx @farryq/jsonldiff before.jsonl after.jsonl --key id --format markdown
npx @farryq/jsonldiff before.jsonl after.jsonl --ci
```

## GitHub Actions

```yaml
- uses: farryq/jsonldiff@v0.1.0
  with:
    before: evals/baseline.jsonl
    after: evals/candidate.jsonl
    key: id
    fail-on-diff: "false"
```

## Related Tools

- [`@farryq/evalschema`](https://github.com/farryq/evalschema) — JSONL eval dataset schema validator
- [`@farryq/evalsplit`](https://github.com/farryq/evalsplit) — Deterministic eval dataset splitter & leakage checker
- [`@farryq/evaldedupe`](https://github.com/farryq/evaldedupe) — JSONL eval dataset deduplicator (exact/norm/Jaccard)

## License

MIT © farryq
