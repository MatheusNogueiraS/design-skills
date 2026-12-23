# design-skills

[![Check](https://github.com/MatheusNogueiraS/design-skills/actions/workflows/check.yml/badge.svg)](https://github.com/MatheusNogueiraS/design-skills/actions/workflows/check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/format-Agent%20Skills-black.svg)](https://agentskills.io)

Agent skills for product designers. Each skill teaches an AI agent a design method, so it does the work the way a senior designer would.

Built to work for any designer:

- **Any agent** that supports the open [Agent Skills](https://agentskills.io) format: Claude Code, Cursor, Codex, OpenCode and more.
- **Any design tool.** Skills accept a link from any tool, a screenshot, a URL or a description, and use a tool integration only when there is one.
- **Any company, any team size, with or without a design system.** Skills carry the method; your context stays private.
- **Any OS.** Windows, macOS and Linux.

## Skills

| Skill | What it does |
| --- | --- |
| [`designing-for-50plus`](.claude/skills/designing-for-50plus/SKILL.md) | Builds and adjusts screens and short journeys for Brazilian users aged 50+ in classes C and D, applying the rules while the screen is made. |
| [`organizing-flows`](.claude/skills/organizing-flows/SKILL.md) | Turns a messy flow on a design canvas into one readable journey with a fixed look, every screen connected from its call to action, without changing any screen. |
| [`building-pwa-prototypes`](.claude/skills/building-pwa-prototypes/SKILL.md) | Builds and publishes clickable prototypes from a design file that open on a phone like an installed app. |

## Install

Requires Node.js 22.20 or later.

```
# Pick skills and agents interactively
npx skills add MatheusNogueiraS/design-skills

# Install one skill for every project
npx skills add MatheusNogueiraS/design-skills --skill <skill-name> -g

# See what is in the repo
npx skills add MatheusNogueiraS/design-skills --list
```

To use a skill once without installing it, paste this into your agent, with the skill's name:

```
Run `npx skills use "https://github.com/MatheusNogueiraS/design-skills" --skill "<skill-name>"` and follow the generated skill instructions now. Read its complete output, redirecting it to a temporary file first if necessary. Resolve relative paths from the supporting-files directory it provides.
```

## How it works

```
  your request ──► agent ──► skill (the method, from this repo)
                       └───► design context (your product and systems, private)
```

A skill knows *how* to do a task. It does not know *your* product. That goes in a **design context** pack that you keep private:

```
my-design-context/
├── product.md          # product, audience, voice and tone
├── design-systems/     # optional: one file per design system you use
└── mappings/           # optional: only if you migrate between systems
```

Every file is optional: a freelancer with no design system can start with `product.md` alone. Start from [`templates/design-context/`](templates/design-context). Skills look for it and fall back to general good practice when there is none.

## Quality

Every skill goes through two harnesses before it is published, after a pre-check that blocks duplicates before any work starts.

**Evals.** Each skill ships its own tests in `evals/evals.json`. The eval harness runs them in a real agent, with and without the skill, grades the results and reports whether the skill beats the agent on its own. A skill is published only at 80% or more over 3 runs on Haiku, Sonnet and Opus. Same format as Anthropic's skill-creator.

```
npm run eval -- <skill-name>
```

**Guard.** Nothing private gets published: no credentials, no links to private design files or workspace tools, no internal addresses, no personal data, no company names, no screenshots. It needs no setup: `npm install` turns it on, it blocks the commit or push on your machine, and the same check runs on every pull request.

Details in [`CONTRIBUTING.md`](CONTRIBUTING.md#evals).

## Contributing

Read [`SCOPE.md`](SCOPE.md) for what belongs here and [`CONTRIBUTING.md`](CONTRIBUTING.md) for how a skill is built, tested and published. Skills live in [`.claude/skills/`](.claude/skills) and follow Anthropic's [skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). A new skill starts with `npm run skill:precheck`, which checks that nothing in the repo already does it; in Claude Code, the `authoring-skills` skill and a hook walk you through the rest. Found something sensitive? See [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE)
