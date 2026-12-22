// The building-pwa-prototypes preflight reports the folder state and never fails or writes.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = resolve(dirname(fileURLToPath(import.meta.url)), "..", ".claude", "skills", "building-pwa-prototypes", "scripts", "preflight.mjs");
const preflight = (dir) => execFileSync(process.execPath, [script, dir], { encoding: "utf8" });

test("an empty folder is a new prototype, and nothing is written", () => {
  const dir = mkdtempSync(join(tmpdir(), "preflight-"));
  try {
    const out = preflight(dir);
    assert.match(out, /no package\.json: a new prototype starts here/);
    assert.match(out, /Design tool: not visible from a script/);
    assert.deepEqual(readdirSync(dir), []);
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
});

test("an existing Vite prototype is recognised", () => {
  const dir = mkdtempSync(join(tmpdir(), "preflight-"));
  try {
    writeFileSync(join(dir, "package.json"), JSON.stringify({ devDependencies: { vite: "^7.0.0" } }));
    mkdirSync(join(dir, "src", "flow"), { recursive: true });
    const out = preflight(dir);
    assert.match(out, /existing Vite project, with a flow engine/);
    assert.match(out, /dependencies not installed/);
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
});
