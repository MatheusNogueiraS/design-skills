// Guard: blocks anything that must never be published from this repo.
//
// Runs on its own: `npm install` turns on git hooks that call it before every
// commit and every push, and CI runs it again on every pull request, so a
// skipped hook (git commit --no-verify) is still caught before merge.
//
// Usage:
//   node scripts/guard.mjs --staged       files staged for commit (pre-commit hook)
//   node scripts/guard.mjs --push         commits about to be pushed (pre-push hook, reads stdin)
//   node scripts/guard.mjs --all          every tracked file (CI, or by hand)
//
// False positive? Add an entry to guard.allow.json with a reason; it is reviewed
// in the pull request like any other change.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MAX_FILE_BYTES, MEDIA_EXT, RULES, deriveCompanyTerms, mask, scanLine } from "./lib/guard-rules.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ZERO_SHA = /^0+$/;
const SELF = new Set(["scripts/guard.mjs", "scripts/lib/guard-rules.mjs"]);

const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "buffer", maxBuffer: 64 * 1024 * 1024 });
const gitText = (...args) => {
  try {
    return git(...args).toString("utf8").trim();
  } catch {
    return "";
  }
};

// ---------------------------------------------------------------------------
// What to scan: a list of { path, read() } where read() returns a Buffer.

function stagedFiles() {
  const paths = gitText("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z").split("\0").filter(Boolean);
  return paths.map((path) => ({ path, read: () => git("show", `:${path}`) }));
}

function filesAt(sha, paths) {
  return paths.map((path) => ({ path, read: () => git("show", `${sha}:${path}`) }));
}

function allTrackedFiles() {
  const paths = gitText("ls-files", "-z").split("\0").filter(Boolean);
  return paths.filter((p) => existsSync(resolve(root, p))).map((path) => ({ path, read: () => readFileSync(resolve(root, path)) }));
}

function pushFiles(stdin) {
  const files = new Map();
  for (const line of stdin.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const [, localSha, , remoteSha] = line.split(/\s+/);
    if (!localSha || ZERO_SHA.test(localSha)) continue; // deleting a branch
    let paths;
    const hasRemote = remoteSha && !ZERO_SHA.test(remoteSha) && gitText("cat-file", "-t", remoteSha) === "commit";
    if (hasRemote) {
      paths = gitText("diff", "--name-only", "--diff-filter=ACMR", "-z", remoteSha, localSha).split("\0").filter(Boolean);
    } else {
      paths = gitText("ls-tree", "-r", "--name-only", "-z", localSha).split("\0").filter(Boolean);
    }
    for (const file of filesAt(localSha, paths)) files.set(`${localSha}:${file.path}`, file);
  }
  return [...files.values()];
}

// ---------------------------------------------------------------------------
// Context: company terms (automatic) and the allowlist.

function companyTerms() {
  const emails = [gitText("config", "user.email"), gitText("config", "--global", "user.email")].filter(Boolean);
  const termsFile = resolve(root, ".private-terms");
  const extraTerms = [
    ...(process.env.GUARD_PRIVATE_TERMS ?? "").split(/[,\n]/),
    ...(existsSync(termsFile) ? readFileSync(termsFile, "utf8").split(/\r?\n/) : []),
  ];
  return deriveCompanyTerms({ emails, adDomain: process.env.USERDNSDOMAIN ?? "", extraTerms });
}

function loadAllowlist() {
  const file = resolve(root, "guard.allow.json");
  if (!existsSync(file)) return [];
  const entries = JSON.parse(readFileSync(file, "utf8")).allow ?? [];
  for (const [i, entry] of entries.entries()) {
    if (!entry.rule || !entry.path || !entry.reason || entry.reason.trim().length < 10) {
      throw new Error(`guard.allow.json entry ${i + 1} needs "rule", "path" and a real "reason" (10+ characters)`);
    }
  }
  return entries;
}

function allowed(allowlist, finding) {
  return allowlist.some((entry) => {
    if (entry.rule !== finding.rule) return false;
    const pathOk = entry.path.endsWith("*") ? finding.path.startsWith(entry.path.slice(0, -1)) : entry.path === finding.path;
    const matchOk = !entry.match || String(finding.match ?? "").includes(entry.match);
    return pathOk && matchOk;
  });
}

// ---------------------------------------------------------------------------
// Scan

function scanFiles(files, context) {
  const findings = [];
  for (const file of files) {
    if (SELF.has(file.path)) continue;
    let buffer;
    try {
      buffer = file.read();
    } catch {
      continue;
    }
    if (MEDIA_EXT.test(file.path)) {
      findings.push({ rule: "media-file", path: file.path, line: 0, detail: "image, video or design file", match: file.path });
      continue;
    }
    if (buffer.length > MAX_FILE_BYTES) {
      findings.push({ rule: "large-file", path: file.path, line: 0, detail: `${Math.round(buffer.length / 1024)} KB`, match: file.path });
      continue;
    }
    if (buffer.includes(0)) continue; // other binary files
    const lines = buffer.toString("utf8").split("\n");
    lines.forEach((text, i) => {
      for (const finding of scanLine(text, context)) findings.push({ ...finding, path: file.path, line: i + 1 });
    });
  }
  return findings;
}

function report(findings, mode) {
  const action = { "--staged": "Commit blocked", "--push": "Push blocked", "--all": "Check failed" }[mode];
  console.error(`\n🛑 Guard: ${findings.length} problem(s). ${action}.\n`);
  const byRule = new Map();
  for (const f of findings) byRule.set(f.rule, [...(byRule.get(f.rule) ?? []), f]);
  for (const [rule, items] of byRule) {
    console.error(`  [${rule}] ${RULES[rule]}`);
    for (const f of items) {
      const where = f.line ? `${f.path}:${f.line}` : f.path;
      const shown = f.rule === "media-file" || f.rule === "large-file" ? "" : `  →  ${mask(f.match)}`;
      console.error(`    ✗ ${where}  ${f.detail}${shown}`);
    }
    console.error("");
  }
  console.error("  Fix the lines above and try again.");
  console.error("  False positive? Add an entry to guard.allow.json with a reason; it is reviewed in the pull request.\n");
}

// ---------------------------------------------------------------------------

const mode = process.argv[2] ?? "--all";
if (!["--staged", "--push", "--all"].includes(mode)) {
  console.error("Usage: node scripts/guard.mjs [--staged | --push | --all]");
  process.exit(2);
}

let files;
if (mode === "--staged") files = stagedFiles();
else if (mode === "--push") files = pushFiles(process.stdin.isTTY ? "" : readFileSync(0, "utf8"));
else files = allTrackedFiles();

const context = { companyTerms: companyTerms() };
const allowlist = loadAllowlist();
const findings = scanFiles(files, context).filter((f) => !allowed(allowlist, f));

if (findings.length > 0) {
  report(findings, mode);
  process.exit(1);
}
const termsNote = context.companyTerms.length > 0 ? `, ${context.companyTerms.length} company term(s) detected on this machine` : "";
console.log(`✓ Guard: ${files.length} file(s) clean${termsNote}.`);
