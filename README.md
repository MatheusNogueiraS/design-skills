# design-skills

Agent skills for product designers. Each skill teaches an AI agent a design method (auditing a screen, migrating between design systems, writing a handoff spec) so it can do the work the way a senior designer would.

The skills are generic on purpose: they carry the method, never a company's content. Your design systems, products and rules live in a **design context** pack that you keep private (see [Design context](#design-context)).

Works with Claude Code, Cursor, Codex, OpenCode and every other agent that supports the open [Agent Skills](https://agentskills.io) format.

## Install

Requires Node.js 22.20 or later.

```bash
# Pick skills and agents interactively
npx skills add MatheusNogueiraS/design-skills

# Install one skill, for every project (global)
npx skills add MatheusNogueiraS/design-skills --skill <skill-name> -g

# See what is in the repo without installing
npx skills add MatheusNogueiraS/design-skills --list
```

## Skills

Skills are grouped by the part of the design work they serve.

| Bucket | What it covers |
| --- | --- |
| [`design-systems/`](skills/design-systems) | Design system context, migration between systems, token and component audits |
| [`ux-review/`](skills/ux-review) | Heuristic review, accessibility, UX writing, design critique |
| [`handoff/`](skills/handoff) | Specs for engineering, design QA of the built product |
| [`research/`](skills/research) | Interview guides, research synthesis |
| [`in-progress/`](skills/in-progress) | Beta skills, public for feedback, hidden from the default install |

No skill is published yet. Each one lands here only after it has been used on real work.

## Design context

A skill knows *how* to audit a screen. It does not know *your* design system. That knowledge goes in a design context pack:

```
my-company-design-context/
├── product.md              # product, audience, voice and tone
├── design-systems/         # one file per design system
└── mappings/               # old system -> new system, per component and token
```

Start from [`templates/design-context/`](templates/design-context) and keep your copy in a private place (a private repo, or your project's own folder). Skills look for it and fall back to general good practice when there is none.

## Contributing

Read [`SCOPE.md`](SCOPE.md) for what belongs here and [`CONTRIBUTING.md`](CONTRIBUTING.md) for how a skill is built, tested and published.

## License

[MIT](LICENSE)
