// Checks that the skills CLI (npx skills) finds every skill in .claude/skills/, the same
// way it will when someone runs `npx skills add MatheusNogueiraS/design-skills`.
// Runs the same on Windows, macOS and Linux.
//
// Usage: npm run check:discovery

import { execSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function countSkills(dir) {
  let count = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) count += countSkills(join(dir, entry.name));
    else if (entry.name === "SKILL.md") count++;
  }
  return count;
}

const expected = countSkills(join(root, ".claude", "skills"));
if (expected === 0) {
  console.log("No skills yet, nothing to discover.");
  process.exit(0);
}

let output = "";
try {
  output = execSync("npx -y skills add . --list", {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, DISABLE_TELEMETRY: "1", INSTALL_INTERNAL_SKILLS: "1" },
  });
} catch (error) {
  output = `${error.stdout ?? ""}${error.stderr ?? ""}`;
}

// The CLI colors the count ("Found \x1b[32m2\x1b[39m skills"): strip ANSI codes before reading it.
const plain = output.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "");
const found = Number(plain.match(/Found (\d+) skill/)?.[1] ?? 0);
if (found !== expected) {
  console.error(output);
  console.error(`FAIL: .claude/skills/ has ${expected} SKILL.md file(s) but the skills CLI found ${found}.`);
  process.exit(1);
}
console.log(`PASS: the skills CLI finds all ${expected} skill(s).`);
