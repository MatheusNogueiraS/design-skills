// Validates the structure of every skill against the Agent Skills specification
// (https://agentskills.io/specification), the rules in CONTRIBUTING.md and the
// eval requirements in SCOPE.md. Content that must never be published
// (credentials, private links, company names) is checked by scripts/guard.mjs.
//
// Usage: npm run validate [-- --quiet]

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rel = (p) => relative(root, p).split(sep).join("/");

const MAX_LINES = 500;
const MAX_BYTES = 20000;
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RESERVED = ["claude", "anthropic"];
const IN_PROGRESS = "in-progress";
const IGNORED_DIRS = new Set([".git", "node_modules"]);
const MIN_EVALS_PUBLISHED = 3;
const quiet = process.argv.includes("--quiet");

const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

function frontmatter(file) {
  const text = readFileSync(file, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/);
  if (!match) return { text, error: "no frontmatter block at the top of the file" };
  const doc = parseDocument(match[1], { strict: true, uniqueKeys: true });
  if (doc.errors.length > 0) {
    return { text, error: `frontmatter is not valid YAML: ${doc.errors[0].message.split("\n")[0]}. Quote any value that contains ": "` };
  }
  return { text, data: doc.toJS() ?? {} };
}

function isInternal(data) {
  const value = data?.metadata?.internal;
  return value === true || value === "true" || value === "1";
}


const CHECK_TYPES = new Set(["contains", "not_contains", "regex"]);

// evals/evals.json follows the schema of Anthropic's skill-creator, plus an
// optional "checks" list of deterministic assertions.
function checkEvals(dir, name, { required }) {
  const file = join(dir, "evals", "evals.json");
  const where = rel(file);
  if (!existsSync(file)) {
    if (required) fail(rel(dir), `published skills need ${MIN_EVALS_PUBLISHED}+ evals in evals/evals.json (see templates/skill/evals/)`);
    return;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    return fail(where, `not valid JSON: ${error.message}`);
  }
  if (data.skill_name !== name) fail(where, `"skill_name" is "${data.skill_name}" but the skill is "${name}"`);
  if (!Array.isArray(data.evals) || data.evals.length === 0) return fail(where, `"evals" must be a non-empty list`);
  if (required && data.evals.length < MIN_EVALS_PUBLISHED) fail(where, `published skills need at least ${MIN_EVALS_PUBLISHED} evals (found ${data.evals.length})`);
  const ids = new Set();
  data.evals.forEach((ev, i) => {
    const at = `${where} eval #${i + 1}`;
    if (!Number.isInteger(ev.id)) fail(at, `"id" must be an integer`);
    else if (ids.has(ev.id)) fail(at, `duplicate id ${ev.id}`);
    else ids.add(ev.id);
    if (typeof ev.prompt !== "string" || ev.prompt.trim().length < 10) fail(at, `"prompt" must be a realistic request (10+ characters)`);
    if (typeof ev.expected_output !== "string" || !ev.expected_output.trim()) fail(at, `"expected_output" must describe what good looks like`);
    if (!Array.isArray(ev.expectations) || ev.expectations.length === 0 || ev.expectations.some((e) => typeof e !== "string" || !e.trim())) {
      fail(at, `"expectations" must be a non-empty list of verifiable statements`);
    }
    for (const f of ev.files ?? []) {
      if (!existsSync(resolve(dir, f))) fail(at, `file "${f}" does not exist (paths are relative to the skill folder)`);
    }
    for (const c of ev.checks ?? []) {
      if (!CHECK_TYPES.has(c.type) || typeof c.value !== "string" || !c.value) fail(at, `each check needs "type" (contains, not_contains, regex) and a "value"`);
      else if (c.type === "regex") {
        try {
          new RegExp(c.value, "i");
        } catch {
          fail(at, `check regex "${c.value}" is not valid`);
        }
      }
    }
  });
}

function checkSkill(file, { isTemplate = false } = {}) {
  const where = rel(file);
  const dir = dirname(file);
  const folder = dir.split(sep).pop();
  const { text, data, error } = frontmatter(file);
  if (error) return fail(where, error);

  // name
  const { name, description, compatibility, metadata } = data;
  if (typeof name !== "string" || name.length === 0) fail(where, "missing `name`");
  else {
    if (name.length > 64) fail(where, "`name` is longer than 64 characters");
    if (!NAME_RE.test(name)) fail(where, "`name` may only use a-z, 0-9 and single hyphens, and cannot start or end with a hyphen");
    if (!isTemplate && name !== folder) fail(where, `\`name\` is "${name}" but the folder is "${folder}"; they must match`);
    for (const word of RESERVED) if (name.includes(word)) fail(where, `\`name\` cannot contain the reserved word "${word}"`);
  }

  // description
  if (typeof description !== "string" || description.trim().length === 0) fail(where, "missing `description`");
  else {
    if (description.length > 1024) fail(where, `\`description\` is ${description.length} characters (max 1024)`);
    if (/[<>]/.test(description)) fail(where, "`description` cannot contain < or >");
  }

  // optional fields
  if (compatibility !== undefined && (typeof compatibility !== "string" || compatibility.length === 0 || compatibility.length > 500)) {
    fail(where, "`compatibility` must be 1-500 characters");
  }
  if (metadata !== undefined) {
    if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) fail(where, "`metadata` must be a map");
    else for (const [key, value] of Object.entries(metadata)) {
      if (typeof value !== "string" && key !== "internal") fail(where, `\`metadata.${key}\` must be a string (quote it)`);
    }
  }

  // size
  const lines = text.split("\n").length;
  const bytes = Buffer.byteLength(text, "utf8");
  if (lines >= MAX_LINES) fail(where, `${lines} lines (keep SKILL.md under ${MAX_LINES}; move detail to references/)`);
  if (bytes >= MAX_BYTES) fail(where, `${bytes} bytes (keep SKILL.md under ${MAX_BYTES}; move detail to references/)`);

  // bucket rules
  if (!isTemplate) {
    const bucket = rel(dir).split("/")[1];
    if (bucket === IN_PROGRESS && !isInternal(data)) fail(where, "skills in in-progress/ need `metadata.internal: \"true\"`");
    if (bucket !== IN_PROGRESS && isInternal(data)) fail(where, "published skills must not set `metadata.internal`; remove it when promoting");
    if (rel(dir).split("/").length !== 3) fail(where, "skills live at skills/<bucket>/<skill-name>/SKILL.md");
  }

  // relative links inside the skill
  for (const md of walk(dir)) {
    if (!md.endsWith(".md")) continue;
    const content = readFileSync(md, "utf8");
    for (const [, target] of content.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const clean = target.split("#")[0];
      const resolved = resolve(dirname(md), clean);
      const linkWhere = rel(md);
      if (!resolved.startsWith(dir + sep) && resolved !== dir) fail(linkWhere, `link "${target}" points outside the skill folder`);
      else if (!existsSync(resolved)) fail(linkWhere, `link "${target}" points to a file that does not exist`);
      else if (md === file && relative(dir, resolved).split(sep).length > 2) fail(linkWhere, `link "${target}" is more than one level deep; keep references one level below SKILL.md`);
    }
  }
  // evals
  if (typeof name === "string") {
    const bucket = isTemplate ? null : rel(dir).split("/")[1];
    checkEvals(dir, name, { required: !isTemplate && bucket !== IN_PROGRESS });
  }
  return name;
}

// 1. Skills
const names = new Map();
const skillsDir = join(root, "skills");
let skillCount = 0;
if (existsSync(skillsDir)) {
  for (const file of walk(skillsDir)) {
    if (!file.endsWith(`${sep}SKILL.md`)) continue;
    skillCount++;
    const name = checkSkill(file);
    if (name) {
      if (names.has(name)) fail(rel(file), `name "${name}" is already used by ${names.get(name)}`);
      else names.set(name, rel(file));
    }
  }
}

// 2. Template
const template = join(root, "templates", "skill", "SKILL.md");
if (existsSync(template)) checkSkill(template, { isTemplate: true });
else fail("templates/skill", "SKILL.md template is missing");

// Report
if (errors.length > 0) {
  console.error(errors.map((e) => `  ✗ ${e}`).join("\n"));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
if (!quiet) console.log(`✓ ${skillCount} skill(s), their evals and the template are valid.`);
