---
name: organizing-flows
description: "Lays out a user flow or journey on a design canvas with one fixed look (dark sections, big titles, a 128 px grid, colored connectors), without changing its logic: never adds, removes or reroutes a connection, never resizes a screen. Use when the user asks to organize, tidy, align, clean up or lay out a flow, a journey or a flow page (organiza o fluxo, arruma a jornada, coloca em formato de jornada), shares a messy flow in a design tool, or wants a flow ready for handoff."
license: MIT
compatibility: "Best with a design-tool MCP server that can move nodes and edit connectors (for example Figma): it reads the real connections and applies the layout in place. Without one, it returns the layout as a column/row grid with x, y for every element, to apply by hand, from a screenshot, an export or a description."
metadata:
  author: MatheusNogueiraS
  version: "0.2.0"
  internal: "true"
---

# Organize a flow

Turns a messy flow into a journey anyone can read left to right: the main journey in the top row, every branch in a clear place under it, every connector leaving and arriving on the right sides. Every flow it touches ends with the same look, whatever file it is in.

**Move the geometry, never the logic.** When in doubt, keep what is there instead of guessing.

Everything this skill needs is in this folder. It does not depend on any spec, token, variable, library or document in the design file: every color is a hex value and every space is in px. The designer's explicit request in the chat is the only thing that overrides it.

## Do and don't

| Do | Don't |
| --- | --- |
| Move elements, resize group titles and sections, set connector sides, colors and dash | Create, delete or reroute a connection on your own |
| Keep every screen at its own width and height | Resize, create or delete a screen or a diagram element |
| Read the flow from the real connections first | Decide the main path from the words "Sim/Não" or "Yes/No" |
| Keep empty space when it shows where a branch comes from | Compact a flow so a screen looks like it comes from the wrong origin |
| Report missing connections, inverted or negative questions, loose and duplicated elements | Fix labels, questions or texts on your own |
| Touch only the sections the designer asked for | "Fix" other sections with the same problem: report them and wait |
| Simulate the whole layout and apply it only with no overlap | Leave anything overlapping, inside or outside the section |
| Follow what the designer changed by hand on a re-run | Undo a manual change of the designer |

## The look

Apply it to every section you organize, replacing any other style. Values are absolute; use them as they are.

| Element | Look |
| --- | --- |
| Section | Fill `#212429`; stroke `#FFFFFF` at 10% opacity, 1 px, inside; corner radius 32. Named after the stretch of flow it holds ("Primeiro acesso") |
| Section title | First element inside the section, same text as its name. Poppins Bold 96, line height 128, `#FFFFFF`, at x 256, y 256 |
| Group title | Vertical stack, gap 24, 122 px tall: the text in Poppins Medium 60, line height auto, letter spacing −1.4 px, `#FFFFFF`; under it a `#FFFFFF` bar, 8 px tall, full width. Text is verb + object ("Informar CPF") |
| Connector, main | `#4394FF`, solid |
| Connector, "no" | `#CE2F23`, solid |
| Connector, secondary | `#C8CBD0`, solid |
| Connector, return | `#C8CBD0`, dashed 8 / 8 |
| Every connector | 4 px, elbowed, corner radius 24, no cap at the start, arrow at the end. Label: 18 px bold `#FFFFFF` on a pill (radius 100) in the line's color |

When Poppins is not available, use the closest sans serif the file has (Inter, Roboto) at the same sizes, and say so in the report.

## The grid

| What | Value |
| --- | --- |
| First section | Top-left corner at x 0, y 0 |
| Between sections | 512 px, edge to edge. Main flow continues to the right; branches go below the section they come from |
| Section padding | 256 px on every side, measured to the nearest element. The section grows as much as the flow needs |
| Section title → content | 256 px (group titles at y 640) |
| Group title → elements | 128 px (main row at y 890) |
| Between elements | 128 px, horizontal and vertical, diagram elements included. With 360 px screens, columns start at x 256 + 488 × n |
| Between group titles on the top row | 256 px |
| Annotation → its element | 64 px, on the left, tops aligned; 24 px between stacked annotations |

Elements on the same row align by their **top**, whatever their height. Never center a short element against a tall one.

## Layout rules

1. **Main journey on top,** left to right, no empty columns. It is not "the yes": it is the blue connector leaving the origin; with no blue, the destination to the right aligned with the origin; with none aligned, the topmost destination. A link to another flow is the main journey only if its connector is blue.
2. **Destinations go in the column right of their origin,** stacked 128 px apart, in the order they appear now. The main one on top, aligned with the origin. A branch never sits under its own origin.
3. **Decisions** (a diamond, a node whose text ends in "?", outputs labelled yes/no): the main answer goes right on the same row, yes or no; the other goes in the next column, under the main destination, and leaves the decision from the bottom. When the main destination is in another group, the decision's own height is a ghost screen: the other answer goes at y = decision top + decision height + 128.
4. **Ghost grouping:** a branch that continues to the right, and the non-main answer of a decision, start 128 px below the lowest element of the area above them, from the column where they start to the end of their group. Other isolated elements (states, variations) only respect their own column. A branch that rejoins the path only counts the columns up to where it rejoins.
5. **Convergence:** a screen reached by two paths goes in the column after the farthest predecessor. A loop that returns to the path takes the columns between them, on the row below. A destination with no continuation reached by several stacked origins goes in the next column, 128 px below the last origin.
6. **Several paths to the same goal:** rows one under the other, start and end aligned. Branches that rejoin are ordered by the number of steps: more steps above.
7. **No false origin:** an isolated element never sits right before, on the same row, an element it does not lead to. Move it below that element.
8. **Links to another flow** (a start/end bubble, a "go to X" node with no "?") go below as secondary destinations, stacked in the order of their triggers on the origin screen.
9. **Unconnected elements** go to the end of the stack of the nearest column, and are reported. Overlapping copies are reported, never deleted.
10. **Connectors** leave the origin from the right (returns included; the non-main answer of a decision from the bottom) and arrive at the left of the **whole screen** (the top-level frame), never at an element inside it. Set the side yourself; never let the tool pick it. Keep the origin element (a button can be the origin).
11. **Never invent groups.** Keep the group titles the flow already has. When it has none, create a single group title over the whole flow, with the section's name, and suggest a split in the report. Group titles cover the full horizontal extent of their group (branches, decisions, start and end included) and start at its first element, with no extra margin. A branch with its own title sits under the group it leaves, 256 px below its lowest element, starting in the column right of the origin; it never goes up to the top row. The next top-row title starts 256 px after everything before it, branches included. Each element belongs to the nearest title above it that covers its x.
12. **Priority when rules conflict:** logic > connections > a clear origin for each branch > grouping > no overlap > spacing > alignment.

Worked examples of rules 3 to 7 and 11: [references/rules.md](references/rules.md).

## Inputs

- **The flow:** a section or page in a design tool (link, selection, name), a screenshot or export, or a written list of screens and connections.
- Nothing else. Do not look for or ask for a spec, tokens or a design context: the look and the rules above are complete.

## Steps

1. **Inventory (read only).** Top-level elements of the section: id, name, type, x, y, width, height, first texts. Every connector with its origin and destination climbed to the top-level element, label, color, dash and sides. Loose elements on the page outside any section. With a Figma connection, read [references/figma.md](references/figma.md) first.
2. **Read the flow.** Real connections first, then the current position and visual order, then the group titles. When none of them settles a relation, do not deduce one: keep the current relation and only fix spacing, overlap and alignment.
3. **Plan the grid.** A column/row table for every element, then x, y from the real widths and heights: main journey, decisions, ghost grouping, convergence and titles computed before anything moves.
4. **Simulate, then apply** in one pass: positions, the section title and group titles (rule 11), connector sides, colors and dash, section size and style. Apply only if nothing overlaps. If the section grew, push what is to the right or below it by the same amount, keeping 512 px. Without write access, stop at the plan (see Output).
5. **Verify.** No overlap between any two non-connector elements; connection count and origin/destination pairs equal to the inventory; every connector colored by its role; a screenshot of the section when the tool allows it.
6. **Report, short** (see Output).

## Output

With write access: a screenshot of the organized section and a short report. Without it: the grid table, then the same report.

The report has only the parts that have something:

- **What changed:** what moved, connectors fixed, section size before and after.
- **For the designer to decide:** missing connections (not created); decisions without yes/no labels, or yes/no on a plain screen; negative questions ("Não tem conta?"); a decision with no blue output when the main journey is unclear; branches that deserve their own group title (own goal, 3+ elements or own decisions); repeated section or title names; empty texts; loose or duplicated elements.
- **Font:** when Poppins was not available and what replaced it.

Example grid table (360 × 800 screens, decision 360 × 240):

| Col | Row | Element | x | y |
| --- | --- | --- | --- | --- |
| 1 | 1 | Informar CPF | 256 | 890 |
| 2 | 1 | CPF válido? (decision) | 744 | 890 |
| 3 | 1 | Criar senha | 1232 | 890 |
| 3 | 2 | CPF inválido (the "no", ghost grouping) | 1232 | 1818 |

## Done when

- [ ] No connection created, deleted or rerouted; count and pairs match the inventory
- [ ] No screen or diagram element resized, created or deleted
- [ ] The main journey is the top row, with no empty columns
- [ ] Every section, title and connector has the look above, in hex and px
- [ ] No two non-connector elements overlap
- [ ] Every connector arrives at the left of a top-level screen
- [ ] The report lists what the designer must decide, or says there is nothing
