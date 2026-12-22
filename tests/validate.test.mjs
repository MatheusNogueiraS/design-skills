// The validator accepts a well-formed skill and names every best-practice violation.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const evals = (name) => JSON.stringify({
  skill_name: name,
  evals: [{ id: 1, prompt: "Organize this flow please.", expected_output: "A grid.", expectations: ["Returns a grid"] }],
});

function validate(skills) {
  const tmp = mkdtempSync(join(tmpdir(), "validate-test-"));
  try {
    cpSync(join(root, "scripts"), join(tmp, "scripts"), { recursive: true });
    cpSync(join(root, "templates"), join(tmp, "templates"), { recursive: true });
    symlinkSync(join(root, "node_modules"), join(tmp, "node_modules"), "junction"); // junction: no admin rights on Windows
    for (const [path, content] of Object.entries(skills)) {
      mkdirSync(dirname(join(tmp, path)), { recursive: true });
      writeFileSync(join(tmp, path), content);
    }
    const r = spawnSync(process.execPath, [join(tmp, "scripts", "validate.mjs")], { encoding: "utf8" });
    return { status: r.status, out: `${r.stdout}${r.stderr}` };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

test("accepts a skill that follows the rules", () => {
  const r = validate({
    ".claude/skills/organizing-flows/SKILL.md": "---\nname: organizing-flows\ndescription: Organizes flows. Use when the user asks to tidy a flow.\nmetadata:\n  internal: \"true\"\n---\n# Organizing flows\n",
    ".claude/skills/organizing-flows/evals/evals.json": evals("organizing-flows"),
  });
  assert.equal(r.status, 0, r.out);
});

test("names every violation", () => {
  const long = Array.from({ length: 120 }, (_, i) => `line ${i}`).join("\n");
  const r = validate({
    ".claude/skills/organize-flow/SKILL.md": "---\nname: organize-flow\ndescription: You can use this to tidy flows. See references\\rules.md.\nversion: 1\n---\n# Organize\n",
    ".claude/skills/organize-flow/references/rules.md": long,
  });
  assert.equal(r.status, 1);
  for (const expected of ["gerund", "third person", "unknown frontmatter field `version`", "Contents", "backslashes", "evals/evals.json"]) {
    assert.match(r.out, new RegExp(expected.replace(/[.*+?^${}()|[\]\\`]/g, "\\$&")), `missing "${expected}" in:\n${r.out}`);
  }
});
