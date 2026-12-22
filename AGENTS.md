# Working in this repo

Instructions for AI agents (and people) who edit this repo.

- Every skill lives at `.claude/skills/<skill-name>/SKILL.md`, the path Claude discovers in a repository (the `npx skills` installer finds it too), and its name starts with a gerund (`organizing-flows`). Do not group skills into category folders until that is decided and recorded in `SCOPE.md`.
- Creating, porting, renaming or restructuring a skill follows the `authoring-skills` skill. It starts with `npm run skill:precheck -- <skill-name> "<what it does and when>"`: show the report to the person and solve what it blocks before writing any file of the skill. In Claude Code, the hooks in `.claude/settings.json` enforce this.
- New skills start from `templates/skill/` as drafts, with `metadata.internal: "true"`.
- Keep the repo clean: create a folder, file or mention only for something that exists. No placeholders for future skills.
- Follow `CONTRIBUTING.md` for the anatomy and the process, `SCOPE.md` for what belongs here, and Anthropic's [skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices), condensed in `.claude/skills/authoring-skills/references/checklist.md`.
- Never write company-specific content into a skill: no employer or client names, internal URLs, private design-file links or real unreleased screens. That content belongs in a design context pack outside this repo. One exception, decided by the maintainer: the team UI kit (not a journey file) may be linked where a skill uses its components; today only `organizing-flows` does, through an entry in `guard.allow.json`. Journey files are never linked.
- Run `npm run check` after any change, and fix every failure before committing. Never bypass the guard (`--no-verify`) and never add a `guard.allow.json` entry without a reason the reviewer can verify.
- Every skill has `evals/evals.json`. When you change a skill, run `npm run eval -- <skill-name>` and report the summary. Before publishing, run them on Haiku, Sonnet and Opus (`npm run eval -- <skill-name> --model haiku`, then `sonnet` and `opus`). When you change the harness (`scripts/`), run `npm test`.
- When a skill is published, update `README.md` and `CHANGELOG.md` in the same change.
- Keep every skill agnostic: no assumption about the company, design tool, agent, operating system or team size. A step that needs a specific tool names it in `compatibility` and offers a fallback.
- Repo tooling must run the same on Windows, macOS and Linux: write scripts in Node.js, not shell.
- Write in English. Skills answer in the user's language at run time. Exception: pull request titles, descriptions and the pull request template are in Brazilian Portuguese.
- Pull requests: branch from an up-to-date `main`, never from the branch of another open pull request. Fill every section of `.github/pull_request_template.md`, with the numbers from `git diff --shortstat origin/main...HEAD`. Never merge: give the person the link and ask them to merge.
