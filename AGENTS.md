# Working in this repo

Instructions for AI agents (and people) who edit this repo.

- Every skill lives at `skills/<bucket>/<skill-name>/SKILL.md`. Buckets: `design-systems`, `ux-review`, `handoff`, `research`, `in-progress`. Do not create new buckets without a decision recorded in `SCOPE.md`.
- New skills start from `templates/skill/` and go to `in-progress/` with `metadata.internal: true`.
- Follow `CONTRIBUTING.md` for the anatomy and the writing rules, and `SCOPE.md` for what belongs here.
- Never write company-specific content into a skill: no employer or client names, internal URLs, private Figma links or real unreleased screens. That content belongs in a design context pack outside this repo.
- Run `npm run validate` after any change under `skills/` or `templates/`, and fix every failure before committing.
- When a skill is promoted, update in the same change: the bucket `README.md`, the top-level `README.md` table and `CHANGELOG.md`.
- Write in English. Skills answer in the user's language at run time.
