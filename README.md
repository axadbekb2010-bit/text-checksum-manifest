# text-checksum-manifest

Create and verify SHA-256 manifests for UTF-8 text file bundles.

Detect accidental changes to generated text exports or backup bundles.

## Run

Requires Node.js 22 or newer. No dependencies, installation, account, or network access required.

```sh
node cli.mjs example.json
# Or pipe a JSON request to stdin:
node cli.mjs < example.json
node --test
```

## Input

files maps relative paths to UTF-8 text. Optional manifest maps paths to expected lowercase SHA-256 hex digests.

```json
{
  "files": {
    "empty.txt": ""
  }
}
```

## Output

```json
{
  "hashes": {
    "empty.txt": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  }
}
```

Sorted hash manifest and, when verifying, added, missing, and changed path lists.

## Library

```js
import { run } from "./index.mjs";
const result = await run({ files: { "empty.txt": "" } });
```

The CLI accepts a UTF-8 JSON file path as its only argument, or reads JSON from standard input. It writes JSON to stdout. Invalid input produces an error on stderr and exit code 1. It does not modify input files.

## Scope and limits

Hashes UTF-8 text exactly, including line endings. This is not a binary file hashing tool or a digital signature. Do not use hashes alone to establish authenticity.

Version 0.1.0 is an initial implementation. Review results before using them in a production workflow.

## Development

Run `node --test` after changes. Tests cover examples, edge cases, invalid input, and the CLI protocol. Contributions should include a reproducible example and a regression test.

## License

MIT. See [LICENSE](LICENSE).
