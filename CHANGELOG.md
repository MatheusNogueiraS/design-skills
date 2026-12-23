# Changelog

All notable changes to this repo. Versions follow [semantic versioning](https://semver.org): a new skill or capability is a minor bump, a fix is a patch, a breaking change to how a skill is called is a major.

## Unreleased

- Repo structure, skill template, design context template and validation.
- Guard: blocks credentials, private links, internal addresses, personal data, company names and media files before every commit, push and pull request, with no setup.
- Eval harness: runs each skill's evals in a real agent with and without the skill, grades them and gates publication at 80%.
- Skills follow Anthropic's skill authoring best practices: they live at `.claude/skills/<skill-name>/`, the path Claude discovers in a repository, with gerund names (`designing-for-50plus`, `building-pwa-prototypes`, `organizing-flows`). The validator checks gerund names, third-person descriptions, frontmatter fields, a table of contents in long reference files and forward-slash paths, and requires evals in drafts too.
- Skill authoring harness: `npm run skill:precheck` checks a new skill's name, overlap with existing skills and the repo state before any file is written; the `authoring-skills` skill walks through the process; Claude Code hooks in `.claude/settings.json` point skill requests to it and block a new skill folder until its pre-check passed.
- Eval harness: `--model haiku|sonnet|opus` runs the evals on a given model; grading stays on the default model.
- Eval harness: runs the agent with project settings only, so skills and plugins installed on the machine no longer leak into the runs with and without the skill.
- Published `designing-for-50plus` (0.2.0), `organizing-flows` (0.3.1) and `building-pwa-prototypes` (0.1.0): the default install and `--list` include them.
- `organizing-flows` 0.3.1: the description says it also works without a design-tool connection, so smaller models use it when the flow comes as an export or a list.
- `organizing-flows` 0.3.0: lays out a flow on the canvas as one readable journey with a fixed look (start, stacked sub-journeys, end), connects every screen from its call to action, shows modals over their origin screen, turns notes into the UI kit annotation component placed in the path, and never creates or changes a screen.
