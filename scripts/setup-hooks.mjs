// Runs on `npm install` (the "prepare" script). Points git at the hooks in
// .githooks/, so the guard runs before every commit and every push without
// anyone having to set it up. Works the same on Windows, macOS and Linux.

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

if (process.env.CI) process.exit(0); // CI runs the guard directly
if (!existsSync(resolve(root, ".git"))) process.exit(0); // installed as a dependency, not a clone

try {
  execFileSync("git", ["config", "core.hooksPath", ".githooks"], { cwd: root, stdio: "ignore" });
  console.log("✓ Guard hooks are on: every commit and push is checked before it leaves your machine.");
} catch {
  console.warn("! Could not turn on the guard hooks. Run: git config core.hooksPath .githooks");
}
