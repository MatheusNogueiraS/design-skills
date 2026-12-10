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

### 0. Set up once

```
git clone https://github.com/MatheusNogueiraS/design-skills
cd design-skills
npm install
```

`npm install` also turns on the [guard](#the-guard): from then on every commit and every push is checked before it leaves your machine. Nothing else to configure.

### 1. Draft

```
cp -r templates/skill skills/in-progress/<skill-name>
```

Rename `name` in the frontmatter (and `skill_name` in `evals/evals.json`) to match the folder, and write the skill. New skills always start in `in-progress/`.

### 2. Write the evals

Before polishing the skill, write how you will know it works: at least 3 evals in `evals/evals.json`, each a realistic request with expectations a grader can verify. Put any input they need (a fictional screen description, a token export) in `evals/files/`. See [Evals](#evals).

### 3. Run it for real

Install the skill from your local copy into the agent you use and try it on a real task. If you can, try a second agent too:

```
npx skills add . --skill <skill-name>
```

Then run the evals and read the report:

```
npm run eval -- <skill-name>
```

Fix the skill (or the evals, when they test the wrong thing) until it passes.

### 4. Check

```
npm run check
```

Structure, evals and the guard, the same checks that run on commit, on push and on GitHub.

### 5. Open a pull request

```
git switch -c skill/<skill-name>
git add skills/in-progress/<skill-name>
git commit -m "Add <skill-name> (in progress)"
git push -u origin skill/<skill-name>
```

Paste the eval summary (`.eval-results/<skill-name>/<time>/summary.md`) in the pull request. The template has the rest of the checklist.

### 6. Promote

When the skill clears the bar in `SCOPE.md`:

1. Move it from `in-progress/` to its bucket and remove `metadata.internal`.
2. Add it to the bucket's `README.md` and to the table in the top-level `README.md`.
3. Add a line to `CHANGELOG.md`.

### 7. Release

After the merge, tag the version:

```
git tag v<x.y.z>
git push --tags
```

Anyone who runs `npx skills update` gets the new version.

Versioning: a new skill or a new capability bumps the minor version; a fix bumps the patch; a change that breaks how people call a skill bumps the major.

## Evals

Each skill carries its own tests in `evals/evals.json`. The format is the one used by Anthropic's skill-creator, so the files work with both tools:

```json
{
  "skill_name": "ux-audit",
  "evals": [
    {
      "id": 1,
      "prompt": "Audit the checkout screen described in files/checkout.md for usability and accessibility.",
      "expected_output": "A prioritized list of issues, each tied to an element, with a fix.",
      "files": ["evals/files/checkout.md"],
      "expectations": ["Flags the low-contrast price label", "Every issue has a severity"],
      "checks": [{ "type": "contains", "value": "severity" }]
    }
  ]
}
```

- `expectations` are graded by an agent that reads the answer and the files it created. Write statements that can be verified from the output, and that only a good result satisfies.
- `checks` are optional and run without an agent: `contains`, `not_contains` or `regex`.
- Inputs are fictional. The guard checks eval files like everything else.

`npm run eval -- <skill-name>` runs every eval twice, with the skill and without it, in a clean temporary folder, and grades both. The agent never sees the expectations. Options:

| Option | Default | |
| --- | --- | --- |
| `--agent` | `claude` | `claude`, `codex`, or `custom` with `EVAL_AGENT_CMD` (any command that reads the prompt on stdin) |
| `--runs` | `1` | runs per eval; use 3 before promoting, to see variance |
| `--only` | all | comma-separated eval ids |
| `--no-baseline` | off | skip the runs without the skill |
| `--min-pass` | `0.8` | pass rate the skill must reach |
| `--dry-run` | off | show the plan, call no agent |

Results land in `.eval-results/` (ignored by git): `summary.md` to read, `benchmark.json` and one `grading.json` per run for tools. Evals can also run on GitHub: add the `run-evals` label to a pull request, or start the **Evals** workflow by hand. That needs an `ANTHROPIC_API_KEY` repo secret.

## The guard

The guard makes sure nothing private is ever published, with no list to maintain. It runs before every commit, before every push and on every pull request, and blocks:

| Rule | What it catches |
| --- | --- |
| `secret` | API keys and tokens (design tools, AI providers, cloud, GitHub), private keys, passwords in text |
| `private-link` | Links to files in design and workspace tools: Figma, Penpot, Sketch, Framer, Zeplin, Google Docs and Drive, Notion, Miro, SharePoint, Atlassian, Slack, Teams and more. Public community pages are fine. |
| `internal-url` | Internal hosts (`.corp`, `.local`, `intranet`...) and private IP addresses |
| `personal-data` | Email addresses (except placeholders like `name@example.com`), CPF and CNPJ numbers, payment card numbers |
| `company-term` | Your company's name, detected automatically from your git email domain and, on Windows, your network domain |
| `media-file` | Images, videos, PDFs and design files, which can show unreleased work |
| `large-file` | Files over 1 MB |

When it blocks, it shows the file, the line and how to fix it. Matches are masked in the output.

- **More terms:** to also block project code names, add them to a `.private-terms` file (one per line; ignored by git), or as a comma-separated `GUARD_PRIVATE_TERMS` repo secret for CI.
- **False positive:** add an entry to `guard.allow.json` with the rule, the file and a reason. It is reviewed in the pull request like code.
- **Skipped hooks** (`git commit --no-verify`) are caught on GitHub: the same guard runs on every pull request, and `main` only accepts changes that pass.
