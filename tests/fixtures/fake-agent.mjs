// A stand-in for a real agent, used by the tests: reads the prompt on stdin and
// answers deterministically, so the eval harness can be tested without an API.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const prompt = readFileSync(0, "utf8");
if (prompt.includes("You are grading")) {
  const expectations = [...prompt.matchAll(/^\d+\. (.+)$/gm)].map((m) => m[1]);
  const withSkill = prompt.includes("SKILL WAS USED");
  console.log(JSON.stringify({
    expectations: expectations.map((text) => ({ text, passed: withSkill, evidence: withSkill ? "found" : "missing" })),
    eval_feedback: "",
  }));
} else if (existsSync(".agents/skills/fixture-skill/SKILL.md")) {
  writeFileSync("report.md", "severity: high\n");
  console.log("SKILL WAS USED. Issues listed with severity.");
} else {
  console.log("Generic answer.");
}
