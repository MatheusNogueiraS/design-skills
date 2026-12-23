// Eval harness: runs a skill's evals in a real agent, with and without the
// skill, grades the results and reports whether the skill earns its place.
//
// Usage:
//   npm run eval -- <skill-name> [options]
//
// Options:
//   --agent <claude|codex|custom>  agent that runs the evals (default: claude)
//   --runs <n>                     runs per eval and configuration (default: 1)
//   --only <ids>                   comma-separated eval ids to run
//   --no-baseline                  skip the runs without the skill
//   --min-pass <0-1>               pass rate the skill must reach (default: 0.8)
//   --parallel <n>                 runs at the same time (default: 2)
//   --timeout <seconds>            per run (default: 600)
//   --model <name>                 model for the claude agent: haiku, sonnet, opus or a full id
//   --dry-run                      show what would run, call no agent
//
// Custom agent: --agent custom with EVAL_AGENT_CMD set to a command that reads
// the prompt on stdin and prints the answer (and EVAL_SKILLS_DIR, the folder
// where that agent looks for project skills; default .agents/skills).
// --model (or EVAL_MODEL) is passed to the claude agent as --model. Grading always
// uses the default model (or EVAL_GRADER_MODEL), so a small model is not graded by itself.
//
// Exit codes: 0 passes, 1 below the minimum pass rate, 2 bad usage,
// 3 the agent could not run (no score is reported).
//
// Results go to .eval-results/<skill>/<timestamp>/ (ignored by git):
// summary.md for people, benchmark.json and grading.json files for tools.
// The grading.json fields (text, passed, evidence) match Anthropic's
// skill-creator, so its viewer can read them.

import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------
// Agents

const AGENTS = {
  claude: {
    command: "claude",
    // Project settings only: user-level skills and plugins (often older copies of these
    // same skills) would otherwise leak into both runs and hide the skill's effect.
    args: (model = process.env.EVAL_MODEL) => ["-p", "--output-format", "text", "--permission-mode", "bypassPermissions", "--setting-sources", "project,local", ...(model ? ["--model", model] : [])],
    skillsDir: ".claude/skills",
    env: (env) => {
      const copy = { ...env };
      delete copy.CLAUDECODE; // allows running inside a Claude Code session
      return copy;
    },
  },
  codex: {
    command: "codex",
    args: () => ["exec", "--skip-git-repo-check", "--full-auto", "-"],
    skillsDir: ".agents/skills",
    env: (env) => env,
  },
  custom: {
    command: null,
    args: () => [],
    skillsDir: process.env.EVAL_SKILLS_DIR || ".agents/skills",
    env: (env) => env,
  },
};

function runAgent(agent, prompt, cwd, timeoutMs) {
  return new Promise((resolvePromise) => {
    const started = Date.now();
    const useShell = agent.command === null || process.platform === "win32";
    const command = agent.command ?? process.env.EVAL_AGENT_CMD;
    const child = spawn(command, agent.args(), { cwd, env: agent.env(process.env), shell: useShell, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      stderr += `\n[eval] timed out after ${timeoutMs / 1000}s`;
      child.kill("SIGKILL");
    }, timeoutMs);
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (error) => (stderr += `\n[eval] ${error.message}`));
    child.on("close", (code) => {
      clearTimeout(timer);
      resolvePromise({ stdout, stderr, code, seconds: (Date.now() - started) / 1000 });
    });
    child.stdin.end(prompt);
  });
}

// ---------------------------------------------------------------------------
// Helpers

function findSkill(name, skillsRoot) {
  const stack = [skillsRoot];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const path = join(dir, entry.name);
      if (entry.name === name && existsSync(join(path, "SKILL.md"))) return path;
      stack.push(path);
    }
  }
  return null;
}

function listFiles(dir, skip = []) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (skip.some((s) => path === s || path.startsWith(s + sep))) continue;
    if (entry.isDirectory()) out.push(...listFiles(path, skip));
    else out.push(path);
  }
  return out;
}

function readText(path, limit = 20000) {
  const buffer = readFileSync(path);
  if (buffer.includes(0)) return null;
  const text = buffer.toString("utf8");
  return text.length > limit ? `${text.slice(0, limit)}\n[truncated]` : text;
}

function runChecks(checks = [], text) {
  return checks.map((c) => {
    let passed;
    if (c.type === "contains") passed = text.toLowerCase().includes(c.value.toLowerCase());
    else if (c.type === "not_contains") passed = !text.toLowerCase().includes(c.value.toLowerCase());
    else passed = new RegExp(c.value, "i").test(text);
    return { text: `[check] ${c.type}: ${c.value}`, passed, evidence: passed ? "Matched in the output." : "Not satisfied by the output." };
  });
}

function parseJsonObject(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const stddev = (xs) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
};
const pct = (x) => `${Math.round(x * 100)}%`;

async function pool(tasks, size) {
  const results = new Array(tasks.length);
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) {
      const i = next++;
      results[i] = await tasks[i]();
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, tasks.length) }, worker));
  return results;
}

// ---------------------------------------------------------------------------
// One run: set up a clean project, run the agent, collect what it produced.

async function executeRun({ agent, skillDir, skillName, ev, config, runDir, timeoutMs }) {
  const work = mkdtempSync(join(tmpdir(), "design-skills-eval-"));
  try {
    const skillsTarget = join(work, ...agent.skillsDir.split("/"));
    if (config === "with_skill") {
      // The skill without its evals, so the agent never sees the expectations.
      cpSync(skillDir, join(skillsTarget, skillName), { recursive: true, filter: (src) => !src.startsWith(join(skillDir, "evals")) });
    }
    const inputs = [];
    for (const f of ev.files ?? []) {
      const target = join(work, "files", basename(f));
      mkdirSync(dirname(target), { recursive: true });
      cpSync(resolve(skillDir, f), target);
      inputs.push(`files/${basename(f)}`);
    }
    const prompt = inputs.length > 0 ? `${ev.prompt}\n\nInput files (in the current folder): ${inputs.join(", ")}` : ev.prompt;

    const result = await runAgent(agent, prompt, work, timeoutMs);

    mkdirSync(join(runDir, "outputs"), { recursive: true });
    writeFileSync(join(runDir, "response.md"), result.stdout);
    if (result.stderr.trim()) writeFileSync(join(runDir, "stderr.log"), result.stderr);
    const produced = listFiles(work, [join(work, ".claude"), join(work, ".agents"), join(work, "files")].concat([skillsTarget]));
    for (const file of produced) {
      const target = join(runDir, "outputs", relative(work, file));
      mkdirSync(dirname(target), { recursive: true });
      cpSync(file, target);
    }
    writeFileSync(join(runDir, "timing.json"), JSON.stringify({ total_duration_seconds: result.seconds, exit_code: result.code }, null, 2));
    return { ...result, outputsDir: join(runDir, "outputs") };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const GRADER_PROMPT = (ev, response, outputs) => `You are grading the result of an AI agent on a product design task. Be strict: an expectation passes only with clear evidence in the result, and surface-level compliance (the right heading with empty or wrong content) fails.

TASK GIVEN TO THE AGENT:
${ev.prompt}

WHAT GOOD LOOKS LIKE:
${ev.expected_output}

THE AGENT'S ANSWER:
<<<
${response || "(empty)"}
>>>

FILES THE AGENT CREATED:
${outputs.length ? outputs.map((o) => `--- ${o.path} ---\n${o.text ?? "(binary file)"}`).join("\n\n") : "(none)"}

EXPECTATIONS TO GRADE:
${ev.expectations.map((e, i) => `${i + 1}. ${e}`).join("\n")}

Reply with JSON only, no other text, in exactly this shape:
{"expectations": [{"text": "<expectation, verbatim>", "passed": true, "evidence": "<quote or specific observation>"}], "eval_feedback": "<one sentence: an expectation that is too easy to pass, or an important outcome no expectation checks; empty if none>"}`;

async function gradeRun({ grader, ev, runDir, response, timeoutMs }) {
  const outputsDir = join(runDir, "outputs");
  const outputs = listFiles(outputsDir).map((p) => ({ path: relative(outputsDir, p), text: readText(p) }));
  const checkResults = runChecks(ev.checks, [response, ...outputs.map((o) => o.text ?? "")].join("\n"));

  const work = mkdtempSync(join(tmpdir(), "design-skills-grade-"));
  let graded;
  try {
    const result = await runAgent(grader, GRADER_PROMPT(ev, response, outputs), work, timeoutMs);
    graded = parseJsonObject(result.stdout);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  const expectationResults = ev.expectations.map((text, i) => {
    const g = graded?.expectations?.[i];
    if (!g) return { text, passed: false, evidence: "The grader did not return a verdict for this expectation." };
    return { text, passed: g.passed === true, evidence: String(g.evidence ?? "") };
  });
  const all = [...expectationResults, ...checkResults];
  const grading = {
    expectations: all,
    summary: { passed: all.filter((e) => e.passed).length, failed: all.filter((e) => !e.passed).length, total: all.length, pass_rate: all.length ? all.filter((e) => e.passed).length / all.length : 0 },
    eval_feedback: graded?.eval_feedback ?? "",
  };
  writeFileSync(join(runDir, "grading.json"), JSON.stringify(grading, null, 2));
  return grading;
}

// ---------------------------------------------------------------------------
// Main

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    agent: { type: "string", default: "claude" },
    runs: { type: "string", default: "1" },
    only: { type: "string" },
    "no-baseline": { type: "boolean", default: false },
    "min-pass": { type: "string", default: "0.8" },
    parallel: { type: "string", default: "2" },
    timeout: { type: "string", default: "600" },
    "dry-run": { type: "boolean", default: false },
    model: { type: "string" },
    "skills-root": { type: "string" }, // used by the tests
  },
});

if (values.model) process.env.EVAL_MODEL = values.model; // read by the claude agent's args
const skillName = positionals[0];
if (!skillName) {
  console.error("Usage: npm run eval -- <skill-name> [--agent claude|codex|custom] [--runs n] [--only 1,2] [--no-baseline] [--model haiku|sonnet|opus] [--dry-run]");
  process.exit(2);
}
const agent = AGENTS[values.agent];
// "" (not undefined) skips the EVAL_MODEL default: the grader runs on the default model.
const grader = values.agent === "claude" ? { ...agent, args: () => agent.args(process.env.EVAL_GRADER_MODEL || "") } : agent;
if (!agent) {
  console.error(`Unknown agent "${values.agent}". Use claude, codex or custom.`);
  process.exit(2);
}
if (values.agent === "custom" && !process.env.EVAL_AGENT_CMD) {
  console.error("--agent custom needs EVAL_AGENT_CMD: a command that reads the prompt on stdin and prints the answer.");
  process.exit(2);
}
const skillDir = findSkill(skillName, values["skills-root"] ? resolve(values["skills-root"]) : join(root, ".claude", "skills"));
if (!skillDir) {
  console.error(`Skill "${skillName}" not found under .claude/skills/.`);
  process.exit(2);
}
const evalsFile = join(skillDir, "evals", "evals.json");
if (!existsSync(evalsFile)) {
  console.error(`${relative(root, evalsFile)} not found. Copy templates/skill/evals/ into the skill and write its evals.`);
  process.exit(2);
}

const runs = Math.max(1, Number(values.runs) || 1);
const minPass = Number(values["min-pass"]);
const timeoutMs = Math.max(30, Number(values.timeout) || 600) * 1000;
const onlyIds = values.only ? new Set(values.only.split(",").map((s) => Number(s.trim()))) : null;
const evals = JSON.parse(readFileSync(evalsFile, "utf8")).evals.filter((ev) => !onlyIds || onlyIds.has(ev.id));
const configs = values["no-baseline"] ? ["with_skill"] : ["with_skill", "without_skill"];
const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
const outDir = join(process.env.EVAL_RESULTS_DIR ? resolve(process.env.EVAL_RESULTS_DIR) : join(root, ".eval-results"), skillName, stamp);

const plan = [];
for (const ev of evals) for (const config of configs) for (let r = 1; r <= runs; r++) plan.push({ ev, config, run: r });

console.log(`Skill: ${skillName}   Agent: ${values.agent}   Evals: ${evals.length}   Runs: ${plan.length}`);
if (values["dry-run"]) {
  for (const p of plan) console.log(`  eval ${p.ev.id}  ${p.config.padEnd(13)}  run ${p.run}  "${p.ev.prompt.slice(0, 60)}${p.ev.prompt.length > 60 ? "…" : ""}"`);
  process.exit(0);
}

const results = await pool(
  plan.map((p) => async () => {
    const runDir = join(outDir, `eval-${p.ev.id}`, p.config, `run-${p.run}`);
    mkdirSync(runDir, { recursive: true });
    const exec = await executeRun({ agent, skillDir, skillName, ev: p.ev, config: p.config, runDir, timeoutMs });
    if (exec.code !== 0 || !exec.stdout.trim()) {
      const reason = (exec.stdout.trim() || exec.stderr.trim() || `exit code ${exec.code}`).split("\n")[0].slice(0, 200);
      process.stdout.write(`  eval ${p.ev.id}  ${p.config.padEnd(13)}  run ${p.run}  AGENT ERROR: ${reason}\n`);
      return { ...p, agentError: reason, seconds: exec.seconds };
    }
    const grading = await gradeRun({ grader, ev: p.ev, runDir, response: exec.stdout, timeoutMs });
    process.stdout.write(`  eval ${p.ev.id}  ${p.config.padEnd(13)}  run ${p.run}  ${pct(grading.summary.pass_rate).padStart(4)}  (${Math.round(exec.seconds)}s)\n`);
    return { ...p, grading, seconds: exec.seconds };
  }),
  Math.max(1, Number(values.parallel) || 2),
);

// The agent itself failed (not signed in, not installed, timed out): that says
// nothing about the skill, so stop instead of reporting a 0% pass rate.
const errored = results.filter((r) => r.agentError);
if (errored.length > 0) {
  console.error(`\n⚠ The agent failed on ${errored.length} of ${results.length} run(s), so no score is reported.`);
  console.error(`  First error: ${errored[0].agentError}`);
  console.error(`  Check that "${values.agent}" is installed and signed in, then run again. Logs: ${relative(root, outDir)}`);
  process.exit(3);
}

// Aggregate
const byConfig = {};
for (const config of configs) {
  const rs = results.filter((r) => r.config === config);
  byConfig[config] = {
    pass_rate: { mean: mean(rs.map((r) => r.grading.summary.pass_rate)), stddev: stddev(rs.map((r) => r.grading.summary.pass_rate)) },
    time_seconds: { mean: mean(rs.map((r) => r.seconds)), stddev: stddev(rs.map((r) => r.seconds)) },
    runs: rs.length,
  };
}
const withRate = byConfig.with_skill.pass_rate.mean;
const baseRate = byConfig.without_skill?.pass_rate.mean;
const delta = baseRate === undefined ? null : withRate - baseRate;
const passed = withRate >= minPass;
const benchmark = { skill_name: skillName, agent: values.agent, timestamp: stamp, min_pass: minPass, configurations: byConfig, delta_pass_rate: delta, passed };
writeFileSync(join(outDir, "benchmark.json"), JSON.stringify(benchmark, null, 2));

const lines = [
  `# Eval report: ${skillName}`,
  "",
  `Agent: ${values.agent} · ${evals.length} eval(s) · ${runs} run(s) each · ${stamp}`,
  "",
  "| Eval | With skill | Without skill |",
  "| --- | --- | --- |",
  ...evals.map((ev) => {
    const rate = (config) => {
      const rs = results.filter((r) => r.ev.id === ev.id && r.config === config);
      return rs.length ? pct(mean(rs.map((r) => r.grading.summary.pass_rate))) : "–";
    };
    return `| ${ev.id} | ${rate("with_skill")} | ${rate("without_skill")} |`;
  }),
  `| **All** | **${pct(withRate)}** | **${baseRate === undefined ? "–" : pct(baseRate)}** |`,
  "",
  `Result: ${passed ? "✅ passes" : "❌ below"} the minimum pass rate of ${pct(minPass)}.${delta === null ? "" : ` The skill ${delta > 0 ? `adds ${pct(delta)}` : delta === 0 ? "adds nothing" : `loses ${pct(-delta)}`} over the agent without it.`}`,
  "",
  "## Failed expectations (with skill)",
  "",
  ...results
    .filter((r) => r.config === "with_skill")
    .flatMap((r) => r.grading.expectations.filter((e) => !e.passed).map((e) => `- Eval ${r.ev.id}, run ${r.run}: ${e.text}\n  - ${e.evidence}`)),
  "",
  "## Grader notes on the evals",
  "",
  ...[...new Set(results.map((r) => r.grading.eval_feedback).filter(Boolean))].map((f) => `- ${f}`),
];
writeFileSync(join(outDir, "summary.md"), lines.join("\n") + "\n");

console.log(`\nWith skill: ${pct(withRate)}${baseRate === undefined ? "" : `   Without skill: ${pct(baseRate)}   Delta: ${delta >= 0 ? "+" : ""}${pct(delta)}`}`);
console.log(`Report: ${relative(root, join(outDir, "summary.md"))}`);
if (!passed) {
  console.error(`\n❌ Pass rate ${pct(withRate)} is below the minimum of ${pct(minPass)}.`);
  process.exit(1);
}
if (delta !== null && delta <= 0) console.warn("\n⚠ The skill does not beat the agent without it. Check whether the evals test what the skill adds.");
console.log("\n✅ Evals pass.");
