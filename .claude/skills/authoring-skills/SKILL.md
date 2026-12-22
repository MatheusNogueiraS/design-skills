---
name: authoring-skills
description: "Guides creating or changing a skill in the design-skills repo, following Anthropic's skill authoring best practices: a pre-check for overlap and repo health first, evals before instructions, the .claude/skills structure, validation, testing on Haiku, Sonnet and Opus, and the pull request. Use when someone asks to create, add, draft, port, rename or restructure a skill (nova skill, criar skill, transformar em skill), or to review whether a skill is ready to publish."
license: MIT
metadata:
  author: MatheusNogueiraS
  version: "0.1.0"
  internal: "true"
---

# Authoring skills

The harness every skill in this repo goes through, from idea to pull request. It turns Anthropic's [skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) and this repo's `SCOPE.md` into steps.

**Never write a file of a new skill before the pre-check passed and the designer saw its report.** The Claude Code hook in `.claude/settings.json` blocks it anyway.

Scripts in this skill (run them, do not read them):

- `scripts/precheck.mjs`: the pre-check of step 1, through `npm run skill:precheck`. Exit 0 is go or review, 1 is stop, 2 is bad usage or not inside the repo.
- `scripts/hook.mjs`: called by Claude Code, never by hand. It points skill requests to this skill and blocks a new skill folder until its pre-check passed; edits to existing skills are never blocked.

## When to use

- Creating a skill, porting one from elsewhere (a plugin, a spec, a prompt), renaming or restructuring skills, or checking whether a draft is ready to publish.
- Not for using a skill on design work: use that skill.

## Steps

Copy this checklist into the reply and tick it as you go:

```
- [ ] 1. Pre-check passed and shown to the designer
- [ ] 2. Gap and 3 evals written, baseline run
- [ ] 3. Skill written from the template
- [ ] 4. npm run check passes
- [ ] 5. Evals pass on Haiku, Sonnet and Opus
- [ ] 6. Real task tried, findings folded back
- [ ] 7. Pull request opened, link given, merge left to the designer
```

### 1. Pre-check

Run, with a gerund name and one sentence of what it does and when:

```
npm run skill:precheck -- <verb-ing-object> "<what it does and when to use it>"
```

Show the report to the designer as it is, then act on the verdict:

- **STOP:** solve every blocking point first. An overlap means improving the existing skill, unless the designer decides it is a separate skill: then run again with `--accept-overlap` and say in the description how they differ.
- **REVIEW:** read each point to the designer and fix what is yours to fix (branch from an up-to-date `main`, commit stray changes).
- **GO:** continue.

### 2. Evals first

Before writing instructions: run the agent on 2–3 real requests **without** the skill and note what it gets wrong. That gap is the skill. Write 3 evals in `evals/evals.json` (format in `CONTRIBUTING.md`) that only a good answer passes, with fictional inputs in `evals/files/`. Run the baseline: `npm run eval -- <name> --dry-run`, then for real.

### 3. Write the skill

`cp -r templates/skill .claude/skills/<name>`, then write only what the agent does not already know. Rules in [references/checklist.md](references/checklist.md); the ones most often missed:

- Description in the third person, with what and when, in the words a designer types.
- Body under 500 lines; detail in `references/`, one level deep; files over 100 lines start with `## Contents`.
- One term per concept, concrete examples, a default instead of a menu of options.
- MCP tools by full name, `Server:tool` (`Figma:use_figma`).
- Company content goes nowhere in the repo: fictional examples only.
- Scripts handle their errors and name their constants.

### 4. Validate

`npm run check` (structure, best-practice rules, guard). Fix every failure; never bypass it.

### 5. Evaluate on three models

```
npm run eval -- <name> --model haiku --runs 3
npm run eval -- <name> --model sonnet --runs 3
npm run eval -- <name> --model opus --runs 3
```

Haiku shows missing guidance, Opus shows over-explaining. To publish: 80% or more on each, and above the baseline. Fix the skill (or an eval that tests the wrong thing) and run again.

### 6. Try it for real

Use it on one real task with the designer. Every mistake they point out becomes a rule or an eval in the same change.

### 7. Pull request

Follow `AGENTS.md`: branch `skill/<name>` from an up-to-date `main`, the template in Brazilian Portuguese with `git diff --shortstat origin/main...HEAD` and the eval summaries. Give the link and ask the designer to merge; never merge. Publishing (removing `metadata.internal`, `README.md`, `CHANGELOG.md`) is its own step, only when `SCOPE.md` is met.

## Output

The pre-check report, then the checklist with each step ticked or the reason it is open, then the eval summary and the PR link. Never collapse the checklist ("2–7 not started"): list every step, so the person sees what comes next, even when the work stops at the pre-check.

## Done when

- [ ] The pre-check report was shown before any file was written
- [ ] `npm run check` passes
- [ ] Eval summaries for the models run are in the reply, with what is still missing to publish
