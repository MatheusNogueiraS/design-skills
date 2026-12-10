# Design context

A design context pack holds what a skill cannot know on its own: your product, your design systems and how they map to each other. Skills read only the files a task needs.

**Keep your copy private.** Copy this folder to a private repo or to your project (for example `acme-design-context/`), then fill it in. Folders named `*-design-context/` are ignored by git in the public `design-skills` repo, so a copy made inside it cannot be committed there by mistake.

## Files

Every file is optional. Fill in only what your work needs: a freelancer with no design system may only need `product.md`; a team migrating between systems will use all three.

| File | What goes in it |
| --- | --- |
| `product.md` | The product, its audience, voice and tone, platforms |
| `design-systems/<system>.md` | One file per design system you use (none, one or several): where it lives, its status, its rules |
| `mappings/<from>--to--<to>.md` | Only if you migrate between systems: how components and tokens map |

Write facts and rules, not essays. Link to the source of truth (the library in your design tool, the code package, the docs site) instead of copying it: when the agent has access to that tool, it reads components and tokens live.
