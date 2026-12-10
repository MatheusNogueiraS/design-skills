# Contributing

Read [`SCOPE.md`](SCOPE.md) first. This file is the process every skill follows, from first draft to release.

## Anatomy of a skill

A skill follows the [Agent Skills specification](https://agentskills.io/specification):

```
skills/<bucket>/<skill-name>/
├── SKILL.md        # required: frontmatter + instructions, under 500 lines
├── references/     # optional: detail the agent reads only when a step needs it
├── scripts/        # optional: code the agent runs
└── assets/         # optional: templates, examples, lookup tables
```

Rules the validator enforces:

- `name` is 1-64 characters of `a-z`, `0-9` and single hyphens, matches the folder name, and does not contain `claude` or `anthropic`.
- `description` is 1-1024 characters with no `<` or `>`.
- `SKILL.md` stays under 500 lines and under 20,000 bytes.
- Every relative link in a skill points to a file that exists, at most one level below `SKILL.md`.
- No credentials anywhere, and none of your private terms (see below).

Rules for good writing, checked in review:

- The `description` says **what** the skill does and **when** to use it, in the third person, with the words a designer would actually type ("audit", "accessibility", "design file", "screen").
- The body has these sections, in this order: **When to use** (and when not to), **Inputs**, **Steps**, **Output**, **Done when**.
- Write only what the agent does not already know. Cut general design advice; keep the method.
- Put the most important instructions in the first 100 lines.
- One excellent example beats several mediocre ones.
- A skill that needs company knowledge reads the design context pack and says what to do when there is none.
- Stay agnostic: accept the inputs designers actually have (a link to any design tool, a screenshot, a live URL, a written description). If a tool-specific integration makes a step better, name it in `compatibility` and keep a fallback.

## The process

### 1. Draft

```
cp -r templates/skill skills/in-progress/<skill-name>
```

Rename `name` in the frontmatter to match the folder and write the skill. New skills always start in `in-progress/`.

### 2. Test on your machine

Install the skill from your local copy into the agent you use, and run it on a real task. If you can, try it in a second agent too:

```
npx skills add . --skill <skill-name>
```

Write down what went wrong and fix the skill until the result is good enough to ship.

### 3. Validate

```
npm install
npm run validate
```

To also block your own private terms (employer name, internal domains, project code names), list them one per line in a `.private-terms` file at the repo root. The file is ignored by git, so the list never leaves your machine.

### 4. Open a pull request

```
git switch -c skill/<skill-name>
git add skills/in-progress/<skill-name>
git commit -m "Add <skill-name> (in progress)"
git push -u origin skill/<skill-name>
```

The pull request template has the checklist. GitHub runs the same validation, plus a check that the `skills` CLI can discover every skill.

### 5. Promote

When the skill clears the bar in `SCOPE.md`:

1. Move it from `in-progress/` to its bucket and remove `metadata.internal`.
2. Add it to the bucket's `README.md` and to the table in the top-level `README.md`.
3. Add a line to `CHANGELOG.md`.

### 6. Release

After the merge, tag the version:

```
git tag v<x.y.z>
git push --tags
```

 Anyone who runs `npx skills update` gets the new version.

Versioning: a new skill or a new capability bumps the minor version; a fix bumps the patch; a change that breaks how people call a skill bumps the major.
