## What it is

<!-- One sentence a reader understands without opening the code. Link the issue if there is one. -->

## What changes

<!-- One line per change, in terms of what the reader will notice, not file by file. -->

-

## In numbers

<!-- From: git diff --shortstat origin/main...HEAD -->

| Files | Lines added | Lines removed |
| --- | --- | --- |
|  |  |  |

## Depends on

<!-- "Nothing", or the pull request that must merge first. A pull request never changes another one that is still open. -->

## How it was tested

<!-- npm run check, and for a skill the eval summary (.eval-results/<skill>/<time>/summary.md, with and without the skill). "n/a" for what no test covers. -->

## Checklist

- [ ] `npm run check` passes
- [ ] Tested on a real task with `npx skills add . --skill <name>` (what you ran, and what came out)
- [ ] Eval summary pasted above (`npm run eval -- <name>`); 3 runs if this publishes a skill
- [ ] No company-specific content: names, internal URLs, private design-file links, real unreleased screens
- [ ] The `description` says what the skill does and when to use it
- [ ] Agnostic: no assumption about company, design tool, agent, OS or team size; tool-specific steps have a fallback
- [ ] If a skill was published: `README.md` and `CHANGELOG.md` are updated
