# Design context

A design context pack holds what a skill cannot know on its own: your product, your design systems and how they map to each other. Skills read only the files a task needs.

**Keep your copy private.** Copy this folder to a private repo or to your project (for example `acme-design-context/`), then fill it in. Folders named `*-design-context/` are ignored by git in the public `design-skills` repo, so a copy made inside it cannot be committed there by mistake.

## Files

| File | What goes in it |
| --- | --- |
| `product.md` | The product, its audience, voice and tone, platforms |
| `design-systems/<system>.md` | One file per design system: where it lives, its status, its rules |
| `mappings/<from>--to--<to>.md` | How components and tokens of one system map to another |

Write facts and rules, not essays. Link to the source of truth (the Figma library, the docs site) instead of copying it: the agent reads components and tokens live from Figma when it has access.
