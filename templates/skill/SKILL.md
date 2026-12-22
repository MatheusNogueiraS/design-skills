---
name: doing-something
description: "Does X for Y (third person, never 'I' or 'you'). Use when the user asks to [task, in the words a designer would use], mentions [keywords], or shares [kind of input]."
license: MIT
# compatibility: "Works best with a design-tool MCP server; falls back to screenshots."  (optional, max 500 characters)
metadata:
  author: your-github-handle
  version: "0.1.0"
  internal: "true"
---

# Doing something

One or two sentences: what this skill produces and why it matters.

## When to use

- Use when ...
- Do not use when ... (name the skill to use instead, if there is one)

## Inputs

Accept the inputs designers actually have. Never require one specific design tool: if a tool integration is available, use it; otherwise work from a screenshot, an export or a description.


- **Required:** what the agent must have before it starts (for example a link to a design file in any tool, a screenshot, a live URL, a PRD).
- **Optional:** what improves the result.
- **Design context:** if a design context pack is available (a folder or skill named `*-design-context`), read only the parts this task needs (`product.md`, `design-systems/`, `mappings/`; any of them may be missing). If there is none, ask the user for the one fact the task cannot do without, and otherwise apply general good practice and say so in the output.

Ask for a missing required input once, then stop.

## Steps

1. ...
2. ...
3. ...

For details the agent only needs sometimes, link a file in `references/` from the step that needs it, for example: read [references/criteria.md](references/criteria.md) when scoring. A reference file over 100 lines starts with a `## Contents` list. Name MCP tools in full, `Server:tool` (for example `Figma:use_figma`).

## Output

Describe the exact shape of the result: the format, the sections, and one short example.

## Done when

- [ ] A check the agent can verify on its own
- [ ] Another check
