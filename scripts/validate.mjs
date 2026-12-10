// Validates every skill in this repo against the Agent Skills specification
// (https://agentskills.io/specification) and the rules in CONTRIBUTING.md, and
// scans the whole repo for credentials and private terms.
//
// Usage: npm run validate
//
// Private terms: list one per line in .private-terms at the repo root (ignored
// by git). Lines starting with # are comments. Matching ignores case.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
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
const TEXT_EXT = /\.(md|mdx|txt|json|ya?ml|mjs|cjs|js|ts|py|sh|ps1|html|css|csv|toml)$/i;

const SECRET_PATTERNS = [
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/],
  ["Figma token", /\bfigd_[A-Za-z0-9_-]{20,}\b/],
  ["Anthropic key", /\bsk-ant-[A-Za-z0-9_-]{20,}\b/],
  ["OpenAI key", /\bsk-(proj-)?[A-Za-z0-9]{32,}\b/],
  ["Slack token", /\bxox[abposr]-[A-Za-z0-9-]{10,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];
// Links to files in design tools are private by default. Public community
// pages are fine. Add patterns here for other tools as people report them.
const DESIGN_FILE_PATTERNS = [
  ["Figma", /figma\.com\/(design|file|proto|board|slides|make)\/[A-Za-z0-9]{10,}/i],
  ["Penpot", /penpot\.app\/#\/(workspace|view)/i],
  ["Sketch", /sketch\.com\/s\/[A-Za-z0-9-]{8,}/i],
  ["Framer", /framer\.com\/projects\//i],
];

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

// 3. Credentials, private Figma links and private terms, across the whole repo
const termsFile = join(root, ".private-terms");
const privateTerms = existsSync(termsFile)
  ? readFileSync(termsFile, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
  : [];

for (const file of walk(root)) {
  if (file === termsFile || !TEXT_EXT.test(file) || statSync(file).size > 2_000_000) continue;
  if (rel(file) === "scripts/validate.mjs") continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const where = `${rel(file)}:${i + 1}`;
    for (const [label, re] of SECRET_PATTERNS) if (re.test(line)) fail(where, `looks like a ${label}; remove it`);
    for (const [tool, re] of DESIGN_FILE_PATTERNS) {
      if (re.test(line)) fail(where, `link to a ${tool} file; these are private by default. Use a public community link or move it to a design context pack`);
    }
    const lower = line.toLowerCase();
    for (const term of privateTerms) if (lower.includes(term.toLowerCase())) fail(where, `contains a private term from .private-terms ("${term}")`);
  });
}

// Report
if (errors.length > 0) {
  console.error(errors.map((e) => `  ✗ ${e}`).join("\n"));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log(`✓ ${skillCount} skill(s) and the template are valid.`);
console.log(`✓ No credentials or private design-file links found.`);
console.log(privateTerms.length > 0
  ? `✓ None of your ${privateTerms.length} private term(s) found.`
  : "  (No .private-terms file: add one to also block your employer's name, domains and code names.)");
