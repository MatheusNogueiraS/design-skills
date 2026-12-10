// End-to-end test of the eval harness with a fake agent (no API needed).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("runs evals with and without the skill, grades and reports", () => {
  const tmp = mkdtempSync(join(tmpdir(), "eval-test-"));
  try {
    const skill = join(tmp, "skills", "ux-review", "fixture-skill");
    mkdirSync(join(skill, "evals"), { recursive: true });
    writeFileSync(join(skill, "SKILL.md"), "---\nname: fixture-skill\ndescription: Test fixture.\n---\n# Fixture\n");
    writeFileSync(join(skill, "evals", "evals.json"), JSON.stringify({
      skill_name: "fixture-skill",
      evals: [{ id: 1, prompt: "Review this screen please.", expected_output: "Issues with severity.", expectations: ["Lists issues with severity"], checks: [{ type: "contains", value: "severity" }] }],
    }));
    const results = join(tmp, "results");
    let failed = false;
    try {
      execFileSync(process.execPath, [join(root, "scripts", "eval.mjs"), "fixture-skill", "--agent", "custom", "--skills-root", join(tmp, "skills"), "--parallel", "1"], {
        env: { ...process.env, EVAL_AGENT_CMD: `"${process.execPath}" "${join(root, "tests", "fixtures", "fake-agent.mjs")}"`, EVAL_RESULTS_DIR: results },
        encoding: "utf8",
        stdio: "pipe",
      });
    } catch {
      failed = true;
    }
    assert.equal(failed, false, "with-skill runs pass, so the command exits 0");
    const [stamp] = readdirSync(join(results, "fixture-skill"));
    const benchmark = JSON.parse(readFileSync(join(results, "fixture-skill", stamp, "benchmark.json"), "utf8"));
    assert.equal(benchmark.configurations.with_skill.pass_rate.mean, 1);
    assert.equal(benchmark.configurations.without_skill.pass_rate.mean, 0);
    assert.equal(benchmark.delta_pass_rate, 1);
    const grading = JSON.parse(readFileSync(join(results, "fixture-skill", stamp, "eval-1", "with_skill", "run-1", "grading.json"), "utf8"));
    assert.ok(grading.expectations.every((e) => "text" in e && "passed" in e && "evidence" in e));
    const outputs = readdirSync(join(results, "fixture-skill", stamp, "eval-1", "with_skill", "run-1", "outputs"));
    assert.deepEqual(outputs, ["report.md"], "files the agent created are collected, the skill itself is not");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("an agent that cannot run is reported as an agent error, not as a 0% score", () => {
  const tmp = mkdtempSync(join(tmpdir(), "eval-test-"));
  try {
    const skill = join(tmp, "skills", "ux-review", "fixture-skill");
    mkdirSync(join(skill, "evals"), { recursive: true });
    writeFileSync(join(skill, "SKILL.md"), "---\nname: fixture-skill\ndescription: Test fixture.\n---\n# Fixture\n");
    writeFileSync(join(skill, "evals", "evals.json"), JSON.stringify({
      skill_name: "fixture-skill",
      evals: [{ id: 1, prompt: "Review this screen please.", expected_output: "x", expectations: ["y"] }],
    }));
    let status = 0;
    try {
      execFileSync(process.execPath, [join(root, "scripts", "eval.mjs"), "fixture-skill", "--agent", "custom", "--skills-root", join(tmp, "skills")], {
        env: { ...process.env, EVAL_AGENT_CMD: `"${process.execPath}" -e "process.exit(1)"`, EVAL_RESULTS_DIR: join(tmp, "results") },
        stdio: "pipe",
      });
    } catch (error) {
      status = error.status;
    }
    assert.equal(status, 3);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
