# Scope

This repo holds skills that product designers use on real work. It is curated: every skill and every change is judged against the bar below.

## What belongs here

A skill belongs here when it clears all four:

1. **It is a method, not content.** It teaches the agent how to do a design task. Anything specific to one company (its design systems, product names, internal links, people) belongs in a design context pack, not in a skill.
2. **It is proven.** It has been run on at least one real task, and it has at least 3 evals that pass at 80% or more, over 3 runs, and beat the same agent without the skill. Until then it stays a draft (see below).
3. **It does not overlap.** If the behaviour can be composed from existing skills, it does not become a new skill: improve the existing one instead.
4. **It works for any designer.** It does not assume one company, one design tool, one agent, one operating system or one team size. If a step is better with a specific tool (for example an MCP server for a design tool), the skill says so in `compatibility` and gives a fallback that works without it (a screenshot, an exported image, a description).

## Never in this repo

- Names, domains or internal URLs of any employer or client
- Links to private design files, libraries or documents (Figma, Penpot, Sketch or any other tool)
- Screenshots or exports of real, unreleased product work
- Credentials, tokens or keys of any kind

The [guard](CONTRIBUTING.md#the-guard) blocks all of this automatically, before every commit, every push and every pull request.

## Drafts

A skill that is not proven yet is a draft: it is marked `metadata.internal: "true"`, so the default install skips it. Removing that mark is what publishes it, once it clears the bar above.
