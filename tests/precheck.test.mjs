// The pre-check scores overlap, and the hook blocks a new skill folder until the pre-check passed.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { similarity } from "../.claude/skills/authoring-skills/scripts/precheck.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const hook = join(root, ".claude", "skills", "authoring-skills", "scripts", "hook.mjs");

test("similarity is high for the same job and low for an unrelated one", () => {
  const existing = "organizing flows Lays out a user flow on a design canvas: screens, decisions and connectors in a grid";
  assert.ok(similarity("tidying journeys Organizes a user flow on the canvas: screens, decisions, connectors", existing) >= 0.55);
  assert.ok(similarity("writing ux copy Rewrites button and error text in plain language", existing) < 0.35);
});

function runHook(project, event) {
  return spawnSync(process.execPath, [hook], {
    input: JSON.stringify(event),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: project },
  });
}

test("hook blocks a new skill without pre-check, allows it after, never blocks existing skills", () => {
  const project = mkdtempSync(join(tmpdir(), "hook-test-"));
  try {
    mkdirSync(join(project, ".claude", "skills", "organizing-flows"), { recursive: true });
    const write = (name) => ({ hook_event_name: "PreToolUse", tool_name: "Write", tool_input: { file_path: join(project, ".claude", "skills", name, "SKILL.md") } });

    assert.equal(runHook(project, write("organizing-flows")).status, 0);
    const blocked = runHook(project, write("writing-ux-copy"));
    assert.equal(blocked.status, 2);
    assert.match(blocked.stderr, /skill:precheck/);

    const cp = { hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "cp -r templates/skill .claude/skills/writing-ux-copy" } };
    assert.equal(runHook(project, cp).status, 2);
    const echo = { hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "echo .claude/skills/writing-ux-copy/SKILL.md" } };
    assert.equal(runHook(project, echo).status, 0, "a path ending in .md is not the md command");

    mkdirSync(join(project, ".claude", "precheck"));
    writeFileSync(join(project, ".claude", "precheck", "writing-ux-copy.json"), JSON.stringify({ verdict: "stop" }));
    assert.equal(runHook(project, write("writing-ux-copy")).status, 2);
    writeFileSync(join(project, ".claude", "precheck", "writing-ux-copy.json"), JSON.stringify({ verdict: "go" }));
    assert.equal(runHook(project, write("writing-ux-copy")).status, 0);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});

test("hook points a skill request to the authoring skill and stays quiet otherwise", () => {
  const ask = (prompt) => runHook(root, { hook_event_name: "UserPromptSubmit", prompt });
  assert.match(ask("Quero criar uma nova skill de copy").stdout, /authoring-skills/);
  assert.equal(ask("Organiza esse fluxo pra mim").stdout, "");
  assert.equal(ask("Vamos validar o desenvolvimento da skill nova, o Organizing Flows").stdout, "", "names an existing skill");
});
