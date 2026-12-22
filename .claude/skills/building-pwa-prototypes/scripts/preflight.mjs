#!/usr/bin/env node
// Checks what a PWA prototype needs in a folder before any code is written.
// Reads only: it never installs, logs in or changes a file.
// Usage: node preflight.mjs [folder]   (default: the current folder)
// The design-tool connection (for example the Figma MCP server) cannot be seen
// from here: the agent checks it with its own tools.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const dir = resolve(process.argv[2] ?? ".");
// Only git needs to run inside the folder; other CLIs run from home, so a background
// process they leave behind (an update check) never holds the folder.
// Enough for a slow `npm --version` or `gh auth status` on a cold machine; a hung CLI must not hang the check.
const CLI_TIMEOUT_MS = 20_000;
const run = (cmd, cwd = cmd.startsWith("git ") ? dir : homedir()) => {
  // shell: true so .cmd shims (npm, vercel) resolve on Windows; commands are fixed strings
  const r = spawnSync(cmd, { cwd, shell: true, encoding: "utf8", timeout: CLI_TIMEOUT_MS });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split(/\r?\n/)[0] ?? "" };
};
const has = (bin) => run(`${bin} --version`).ok;

const rows = [];
const add = (status, area, detail, fix = "") => rows.push({ status, area, detail, fix });

// Runtime
const [major, minor] = process.versions.node.split(".").map(Number);
const nodeOk = major > 22 || (major === 22 && minor >= 18);
add(nodeOk ? "ok" : "missing", "Node.js", `v${process.versions.node}`, nodeOk ? "" : "install Node.js 22.18 or newer (https://nodejs.org)");
const npm = run("npm --version");
add(npm.ok ? "ok" : "missing", "npm", npm.ok ? npm.out : "not found", npm.ok ? "" : "comes with Node.js: reinstall Node.js");

// Git
if (!has("git")) add("missing", "git", "not found", "install git (https://git-scm.com)");
else if (!run("git rev-parse --is-inside-work-tree").ok) add("warn", "git", "this folder is not a repository yet", "git init, or clone the existing repository");
else {
  const remote = run("git remote get-url origin");
  add(remote.ok ? "ok" : "warn", "git", remote.ok ? `repository, origin ${remote.out}` : "repository with no remote", remote.ok ? "" : "create the GitHub repository and add it as origin");
  const dirty = run("git status --porcelain").out;
  if (dirty) add("warn", "git", "uncommitted changes in the folder", "commit or stash them before starting");
}

// GitHub
if (!has("gh")) add("missing", "GitHub", "gh CLI not found", "install it (https://cli.github.com) and run gh auth login, or use a GitHub MCP connection");
else {
  const auth = run("gh auth status").ok;
  add(auth ? "ok" : "missing", "GitHub", auth ? "gh signed in" : "gh not signed in", auth ? "" : "gh auth login");
}

// Hosting: the first CLI found wins
const hosts = [
  { bin: "vercel", name: "Vercel", who: "vercel whoami", login: "vercel login", linked: () => existsSync(join(dir, ".vercel", "project.json")), link: "vercel link" },
  { bin: "netlify", name: "Netlify", who: "netlify status", login: "netlify login", linked: () => existsSync(join(dir, ".netlify", "state.json")), link: "netlify link" },
  { bin: "wrangler", name: "Cloudflare Pages", who: "wrangler whoami", login: "wrangler login", linked: () => existsSync(join(dir, "wrangler.toml")) || existsSync(join(dir, "wrangler.json")), link: "create the Pages project on first deploy" },
];
const host = hosts.find((h) => has(h.bin));
if (!host) add("missing", "Hosting", "no Vercel, Netlify or Cloudflare CLI found", "npm i -g vercel, then vercel login (or use a hosting MCP connection, or GitHub Pages)");
else {
  const who = run(host.who);
  add(who.ok ? "ok" : "missing", "Hosting", who.ok ? `${host.name}: ${who.out}` : `${host.name}: not signed in`, who.ok ? "" : host.login);
  if (who.ok && !host.linked()) add("warn", "Hosting", `folder not linked to a ${host.name} project`, host.link);
}

// The folder itself
const pkgPath = join(dir, "package.json");
if (!existsSync(pkgPath)) add("info", "Folder", "no package.json: a new prototype starts here");
else {
  let pkg = {};
  try { pkg = JSON.parse(readFileSync(pkgPath, "utf8")); } catch { add("missing", "Folder", "package.json does not parse", "fix the JSON before going on"); }
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const kind = deps.vite ? "existing Vite project" : "existing project without Vite";
  add("info", "Folder", existsSync(join(dir, "src", "flow")) ? `${kind}, with a flow engine (src/flow)` : kind);
  if (!existsSync(join(dir, "node_modules"))) add("warn", "Folder", "dependencies not installed", "npm install");
  if (!existsSync(join(dir, "public", "manifest.webmanifest"))) add("info", "Folder", "no web app manifest yet");
}

add("agent", "Design tool", "not visible from a script", "the agent calls the design-tool MCP server (for Figma: whoami), then reads the file the user gives");

const icon = { ok: "✓", warn: "!", missing: "✗", info: "·", agent: "?" };
console.log(`Preflight for ${dir}\n`);
for (const r of rows) console.log(`${icon[r.status]} ${r.area}: ${r.detail}${r.fix ? `  →  ${r.fix}` : ""}`);
const missing = rows.filter((r) => r.status === "missing").map((r) => r.area);
console.log(`\n${missing.length ? `Missing: ${[...new Set(missing)].join(", ")}` : "Nothing missing."}`);
