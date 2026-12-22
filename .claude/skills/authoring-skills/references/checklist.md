# Checklist for a skill

Read before writing a skill and before saying it is ready. Part 1 is Anthropic's checklist for effective skills, from the [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). Part 2 is what this repo adds. `npm run check` enforces the items marked (auto).

## Contents

- Part 1: Anthropic's checklist
- Part 2: This repo
- Frontmatter

## Part 1: Anthropic's checklist

Core quality

- [ ] Description is specific and includes key terms
- [ ] Description includes both what the Skill does and when to use it
- [ ] `SKILL.md` body is under 500 lines (auto)
- [ ] Additional details are in separate files (if needed)
- [ ] No time-sensitive information (or in "old patterns" section)
- [ ] Consistent terminology throughout
- [ ] Examples are concrete, not abstract
- [ ] File references are one level deep (auto)
- [ ] Progressive disclosure used appropriately
- [ ] Workflows have clear steps

Code and scripts

- [ ] Scripts solve problems rather than defer to Claude
- [ ] Error handling is explicit and helpful
- [ ] No "voodoo constants" (all values justified)
- [ ] Required packages listed in instructions and verified as available
- [ ] Scripts have clear documentation
- [ ] No Windows-style paths (all forward slashes) (auto)
- [ ] Validation/verification steps for critical operations
- [ ] Feedback loops included for quality-critical tasks

Testing

- [ ] At least three evaluations created (auto to publish)
- [ ] Tested with Haiku, Sonnet, and Opus
- [ ] Tested with real usage scenarios
- [ ] Team feedback incorporated (if applicable)

## Part 2: This repo

- [ ] Lives at `.claude/skills/<name>/SKILL.md`, the path Claude discovers in a repository; the `npx skills` installer finds it there too (auto)
- [ ] Name starts with a gerund: `organizing-flows`, not `organize-flow` or `flow-helper` (auto)
- [ ] Description in the third person (auto), no `<` or `>` (auto), under 1024 characters (auto)
- [ ] Body sections in order: When to use, Inputs, Steps, Output, Done when (`authoring-skills` is a workflow and has no Inputs)
- [ ] Reference files over 100 lines start with `## Contents` (auto)
- [ ] MCP tools named in full, `Server:tool`, for example `Figma:use_figma`, `GitHub:get_me`
- [ ] Works for any designer: no assumption about company, design tool, agent, OS or team size; a tool-specific step names the tool in `compatibility` and gives a fallback
- [ ] No company content: names, internal URLs, private file links, real unreleased screens (guard, auto)
- [ ] `evals/evals.json` exists, also in drafts (auto); 3+ evals to publish (auto)
- [ ] A new skill is a draft (`metadata.internal: "true"`) until `SCOPE.md` is met

## Frontmatter

Only the fields of the [Agent Skills specification](https://agentskills.io/specification) (auto): `name` and `description` (required), `license`, `compatibility` (1–500 characters), `metadata` (string values; `internal`, `author`, `version`) and `allowed-tools`.
