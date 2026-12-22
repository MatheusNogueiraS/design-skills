// Claude Code hook (see .claude/settings.json) that puts every new skill through
// the authoring harness:
//   UserPromptSubmit: a request to create a skill gets pointed to the
//                     authoring-skills skill, which starts with the pre-check.
//   PreToolUse:       creating files in a skill folder that does not exist yet is
//                     blocked until `npm run skill:precheck` passed for that name.
// Edits to existing skills are never blocked. Reads the hook event on stdin.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.CLAUDE_PROJECT_DIR
  ? resolve(process.env.CLAUDE_PROJECT_DIR)
  : resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", ".."); // .claude/skills/authoring-skills/scripts -> repo root

const CREATE_SKILL_RE = /\b(nova|novo|new|criar|crie|cria|create|adicionar|add|montar|desenvolver)\b.{0,40}\bskills?\b|\bskills?\b.{0,20}\b(nova|new)\b/i;
const SKILL_PATH_RE = /\.claude[\\/]+skills[\\/]+([a-z0-9][a-z0-9-]*)/gi;
// A command in command position (start, or after a space, ; & | or parenthesis), so "SKILL.md" is not "md".
const CREATING_CMD_RE = /(^|[\s;&|(])(cp|mkdir|mv|git\s+mv|New-Item|Copy-Item|Move-Item|ni|md)\s/i;

function precheckVerdict(name) {
  const file = join(root, ".claude", "precheck", `${name}.json`);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8")).verdict ?? null;
  } catch {
    return null;
  }
}

function blockNewSkill(names) {
  for (const name of new Set(names)) {
    if (existsSync(join(root, ".claude", "skills", name))) continue; // existing skill: free to edit
    const verdict = precheckVerdict(name);
    if (verdict === "go" || verdict === "review") continue;
    process.stderr.write(
      `New skill "${name}": ${verdict === "stop" ? "the pre-check said STOP" : "no pre-check yet"}. ` +
      `Follow the authoring-skills skill: run \`npm run skill:precheck -- ${name} "<what it does and when to use it>"\`, ` +
      `show the report to the designer and solve what it blocks before creating the skill.\n`,
    );
    process.exit(2);
  }
}

let event = {};
try {
  event = JSON.parse(readFileSync(0, "utf8") || "{}");
} catch {
  process.exit(0); // never break the session on a malformed event
}

// A prompt that names an existing skill ("organizing flows") is about that skill, not a new one.
function namesExistingSkill(prompt) {
  const dir = join(root, ".claude", "skills");
  if (!existsSync(dir)) return false;
  const text = prompt.toLowerCase().replace(/[-_]/g, " ");
  return readdirSync(dir).some((name) => text.includes(name.replace(/-/g, " ")));
}

if (event.hook_event_name === "UserPromptSubmit") {
  const prompt = event.prompt ?? "";
  if (CREATE_SKILL_RE.test(prompt) && !namesExistingSkill(prompt)) {
    console.log(
      "This request is about creating a skill in this repo. Use the authoring-skills skill: " +
      "run the pre-check (npm run skill:precheck) and show its report before writing any file.",
    );
  }
  process.exit(0);
}

if (event.hook_event_name === "PreToolUse") {
  const input = event.tool_input ?? {};
  if (typeof input.file_path === "string") {
    const m = [...input.file_path.matchAll(SKILL_PATH_RE)];
    if (m.length) blockNewSkill(m.map((x) => x[1].toLowerCase()));
  }
  if (typeof input.command === "string" && CREATING_CMD_RE.test(input.command)) {
    const m = [...input.command.matchAll(SKILL_PATH_RE)];
    if (m.length) blockNewSkill(m.map((x) => x[1].toLowerCase()));
  }
}
process.exit(0);
