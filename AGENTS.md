# Working in this repo

Instructions for AI agents (and people) who edit this repo.

- Every skill lives at `skills/<bucket>/<skill-name>/SKILL.md`. Buckets: `design-systems`, `ux-review`, `handoff`, `research`, `in-progress`. Do not create new buckets without a decision recorded in `SCOPE.md`.
- New skills start from `templates/skill/` and go to `in-progress/` with `metadata.internal: true`.
- Follow `CONTRIBUTING.md` for the anatomy and the writing rules, and `SCOPE.md` for what belongs here.
- Never write company-specific content into a skill: no employer or client names, internal URLs, private design-file links or real unreleased screens. That content belongs in a design context pack outside this repo.
- Run `npm run check` after any change, and fix every failure before committing. Never bypass the guard (`--no-verify`) and never add a `guard.allow.json` entry without a reason the reviewer can verify.
- Every skill has `evals/evals.json`. When you change a skill, run `npm run eval -- <skill-name>` and report the summary. When you change the harness (`scripts/`), run `npm test`.
- When a skill is promoted, update in the same change: the bucket `README.md`, the top-level `README.md` table and `CHANGELOG.md`.
- Keep every skill agnostic: no assumption about the company, design tool, agent, operating system or team size. A step that needs a specific tool names it in `compatibility` and offers a fallback.
- Repo tooling must run the same on Windows, macOS and Linux: write scripts in Node.js, not shell.
- Write in English. Skills answer in the user's language at run time.
