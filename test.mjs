import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { run } from "./index.mjs";
test("behavior 1", async () =>
  assert.deepEqual(await run({ files: { "empty.txt": "" } }), {
    hashes: {
      "empty.txt":
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    },
  }));
test("behavior 2", async () =>
  assert.deepEqual(
    await run({
      files: {},
      manifest: {
        gone: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      },
    }),
    { hashes: {}, added: [], missing: ["gone"], changed: [] },
  ));
test("behavior 3", async () =>
  assert.deepEqual(await run({ files: { a: "abc" }, manifest: {} }), {
    hashes: {
      a: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    },
    added: ["a"],
    missing: [],
    changed: [],
  }));
test("invalid input 1", async () =>
  assert.rejects(async () => run({ files: { a: 3 } })));
test("invalid input 2", async () =>
  assert.rejects(async () => run({ files: {}, manifest: { a: "bad" } })));
test("CLI uses stdin and returns JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: '{"files":{"empty.txt":""}}',
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), {
    hashes: {
      "empty.txt":
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    },
  });
});
test("CLI rejects malformed JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: "{",
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  assert.ok(r.stderr.length > 0);
});

test("library preserves the caller input", async () => {
  const input = JSON.parse('{"files":{"empty.txt":""}}');
  const copy = structuredClone(input);
  await run(input);
  assert.deepEqual(input, copy);
});
test("CLI accepts a JSON file path", () => {
  const r = spawnSync(process.execPath, ["cli.mjs", "example.json"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotThrow(() => JSON.parse(r.stdout));
});
test("CLI reports unreadable input files", () => {
  const r = spawnSync(
    process.execPath,
    ["cli.mjs", "__missing_input_file__.json"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.ok(r.stderr.length > 0);
});

test("detects changed content", () => {
  const manifest = run({ files: { a: "" } }).hashes;
  const result = run({ files: { a: "changed" }, manifest });
  assert.deepEqual(result.changed, ["a"]);
  assert.deepEqual(result.added, []);
});
