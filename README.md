# @farryq/jsonldiff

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

## License

MIT © farryq
