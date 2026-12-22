// Pre-check before creating a skill: is the name valid and free, does a skill
// already do this, and is the repo in a state where a new skill can start?
// Prints a short report and records the verdict for the Claude Code hook.
// Runs the same on Windows, macOS and Linux.
//
// Usage: npm run skill:precheck -- <skill-name> "<what it does and when to use it>" [--accept-overlap]
// --accept-overlap: the designer read the overlap and decided the skill is still needed.
//
// Exit codes: 0 go or review (read the report), 1 stop, 2 bad usage.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// .claude/skills/authoring-skills/scripts -> repo root
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const skillsDir = join(root, ".claude", "skills");
// Where the verdict is recorded for the hook; ignored by git (.claude/* in .gitignore).
export const PRECHECK_DIR = join(root, ".claude", "precheck");

// Share of the smaller word set two skills have in common. Above OVERLAP the new
// skill likely duplicates an existing one; above RELATED it should say how it differs.
// Tuned on this repo: its unrelated skills score up to 0.25 against each other.
const OVERLAP = 0.55;
const RELATED = 0.35;
const STOPWORDS = new Set(`the and for with from that this when use uses used user users asks ask into onto your their them they its
any all are not but can each only one per via also more most such than then what which who will would like
para com que uma por dos das nos nas como mais sem quando sobre pelo pela ele ela isso esse essa este esta`.split(/\s+/));

const words = (text) => new Set(
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    .map((w) => w.replace(/(ing|ings|es|s)$/, "")),
);
export function similarity(a, b) {
  const A = words(a), B = words(b);
  if (A.size === 0 || B.size === 0) return 0;
  let shared = 0;
  for (const w of A) if (B.has(w)) shared++;
  return shared / Math.min(A.size, B.size);
}

function existingSkills() {
  if (!existsSync(skillsDir)) return [];
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(skillsDir, e.name, "SKILL.md")))
    .map((e) => {
      const text = readFileSync(join(skillsDir, e.name, "SKILL.md"), "utf8");
      const description = text.match(/^description:\s*"?(.*?)"?\s*$/m)?.[1] ?? "";
      return { name: e.name, description };
    });
}

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" }); // no shell: node, git and gh are real executables
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim() };
};

function main() {
  const argv = process.argv.slice(2);
  const acceptOverlap = argv.includes("--accept-overlap");
  const [name, ...rest] = argv.filter((a) => a !== "--accept-overlap");
  const intent = rest.join(" ").trim();
  if (!name || !intent) {
    console.error('Usage: npm run skill:precheck -- <skill-name> "<what it does and when to use it>"');
    process.exit(2);
  }

  if (!existsSync(join(root, "scripts", "validate.mjs"))) {
    console.error(`Not inside the design-skills repo (no scripts/validate.mjs under ${root}). Run the pre-check from a clone of the repo.`);
    process.exit(2);
  }

  const stop = [], review = [], ok = [];

  // 1. Name
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) stop.push(`Name "${name}": use 1-64 characters of a-z, 0-9 and single hyphens.`);
  if (/claude|anthropic/.test(name)) stop.push(`Name "${name}" contains a reserved word (claude, anthropic).`);
  if (!/^[a-z0-9]+ing(-|$)/.test(name)) stop.push(`Name "${name}" should start with a gerund (verb + -ing), for example "organizing-flows".`);
  if (existsSync(join(skillsDir, name))) stop.push(`.claude/skills/${name}/ already exists: improve that skill instead.`);
  if (stop.length === 0) ok.push(`Name "${name}" is valid and free.`);

  // 2. Overlap with existing skills
  const matches = existingSkills()
    .filter((s) => s.name !== name)
    .map((s) => ({ ...s, score: similarity(`${name.replace(/-/g, " ")} ${intent}`, `${s.name.replace(/-/g, " ")} ${s.description}`) }))
    .sort((a, b) => b.score - a.score);
  for (const m of matches) {
    const pct = `${Math.round(m.score * 100)}%`;
    if (m.score >= OVERLAP) {
      const msg = `Overlaps with ${m.name} (${pct} shared terms). SCOPE.md: if it can be composed from an existing skill, improve that skill instead.`;
      if (acceptOverlap) review.push(`${msg} Overlap accepted by the designer (--accept-overlap): say in the description how they differ.`);
      else stop.push(`${msg} If the designer decides it is still a separate skill, run again with --accept-overlap.`);
    }
    else if (m.score >= RELATED) review.push(`Close to ${m.name} (${pct}). Say in the description how they differ, so the agent picks the right one.`);
  }
  if (!matches.some((m) => m.score >= RELATED)) ok.push(`No existing skill is close (${matches.length} compared).`);

  // 3. Repo state
  const valid = run(process.execPath, [join(root, "scripts", "validate.mjs"), "--quiet"]);
  if (valid.ok) ok.push("The repo validates (npm run validate).");
  else stop.push(`The repo does not validate: fix it first.\n${valid.out}`);

  const branch = run("git", ["branch", "--show-current"]).out;
  const dirty = run("git", ["status", "--porcelain"]).out.split("\n").filter(Boolean).length;
  const behind = Number(run("git", ["rev-list", "--count", "HEAD..origin/main"]).out) || 0;
  if (branch === "main") review.push(`On main: create the branch first (git switch -c skill/${name} origin/main).`);
  if (dirty > 0) review.push(`${dirty} uncommitted change(s): commit or stash them so the new skill is its own change.`);
  if (behind > 0) review.push(`${behind} commit(s) behind origin/main (as of the last fetch): update before branching.`);

  const prs = run("gh", ["pr", "list", "--state", "open", "--json", "number,title,headRefName"]);
  if (prs.ok) {
    const open = JSON.parse(prs.out || "[]");
    const related = open.filter((p) => similarity(`${name} ${intent}`, `${p.title} ${p.headRefName}`) >= RELATED);
    for (const p of related) review.push(`Open PR #${p.number} "${p.title}" may touch the same thing.`);
    if (related.length === 0) ok.push(`No related open PR (${open.length} open).`);
  } else review.push("Could not list open PRs (gh not available): check GitHub by hand.");

  // Report
  const verdict = stop.length ? "stop" : review.length ? "review" : "go";
  const label = { go: "GO: start the skill", review: "REVIEW: read the points below before starting", stop: "STOP: fix these before creating the skill" }[verdict];
  const lines = [`# Pre-check: ${name}`, "", `**${label}**`, ""];
  if (stop.length) lines.push("## Blocking", ...stop.map((s) => `- ${s}`), "");
  if (review.length) lines.push("## To review", ...review.map((s) => `- ${s}`), "");
  if (ok.length) lines.push("## OK", ...ok.map((s) => `- ${s}`), "");
  if (matches.length) lines.push("## Closest skills", ...matches.slice(0, 3).map((m) => `- ${m.name}: ${Math.round(m.score * 100)}%`), "");
  console.log(lines.join("\n"));

  mkdirSync(PRECHECK_DIR, { recursive: true });
  writeFileSync(join(PRECHECK_DIR, `${name}.json`), JSON.stringify({ name, intent, verdict, stop, review, date: new Date().toISOString() }, null, 2));
  process.exit(verdict === "stop" ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
