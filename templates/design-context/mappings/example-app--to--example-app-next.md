# example-app to example-app-next

Only needed if you migrate between design systems; delete this folder otherwise. Mapping used when migrating screens from one design system to another. Name the file `<from>--to--<to>.md`.

## Components

| From | To | Notes |
| --- | --- | --- |
| Button / Primary | Button / variant=primary | Size `md` is the new default |
| Card / Elevated | (none) | Use Surface + shadow token `elevation/2` |

## Tokens

| From | To |
| --- | --- |
| `color/brand/500` | `color/bg/accent` |

## Not mapped

Components with no equivalent, and the decision for each (keep, rebuild, flag for review).
