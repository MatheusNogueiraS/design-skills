---
name: organizing-flows
description: "Turns a messy user flow or journey on a design canvas into one readable journey with a fixed look (dark sections, big titles, a 128 px grid, colored connectors): start, stacked sub-journeys and end in reading order, every screen connected from its call to action, modals shown over their origin screen, notes turned into annotation components placed in the path. Never creates, resizes or changes a screen, and never deletes an existing connection. Use when the user asks to organize, tidy, align, clean up or lay out a flow, a journey or a flow page (organiza o fluxo, arruma a jornada, coloca em formato de jornada), shares a messy flow in a design tool, or wants a flow ready for handoff."
license: MIT
compatibility: "Best with a design-tool MCP server that can move nodes, create frames and edit connectors (for example Figma): it reads the real connections and applies the layout in place. Annotations use the team UI kit's annotation component when the file can import it, and an equivalent frame when it cannot. Without a connection, it returns the plan as a column/row grid with x, y for every element, to apply by hand, from a screenshot, an export or a description."
metadata:
  author: MatheusNogueiraS
  version: "0.3.0"
  internal: "true"
---

# Organize a flow

Turns a messy flow into a journey anyone can read left to right: where it starts, what it opens, where it ends, every screen connected to the next, every rule before the screen it explains. Same look in any file.

**Screens are untouchable.** Never create, resize, rename the content of, or change a screen. No exception. Everything else (position, connections, titles, sections, notes) serves a readable journey.

Every color here is hex and every space px. The only outside reference is the team UI kit (title and annotation components, see "Annotations"). The designer's explicit request overrides anything here except the rule above.

## Do and don't

| Do | Don't |
| --- | --- |
| Move elements, resize titles and sections, set connector sides, colors and dash | Create, resize or change a screen, or anything inside one |
| Connect every screen to the next one from its call to action (blue) | Delete or reroute a connection the designer made, except to point it at the sheet of a modal or at an annotation in its path |
| List every connection you inferred, for the designer to confirm | Invent a connection when no button, field or text says where it goes |
| Put a loose modal on a background: a copy of its origin screen, an overlay, the sheet on top | Leave a modal or state inside its own section, or with nothing behind it |
| Turn notes, post-its and rule tables into annotation components in the path | Leave a loose note next to a screen |
| Remove a copy of a card placed above the sub-journey it opens, and sections left empty | Remove anything else (a note is replaced by an annotation, never dropped) |
| Add a title marked "(nome sugerido)" only where the journey needs one (rule 7 of "The journey") | Split a simple flow into groups, or rename a title the designer wrote without saying so |
| Keep lines off screens and lines from crossing; drop a label that adds nothing | Leave a line over a screen, two lines crossing, or a label over a screen |
| Report labels, questions or texts that look wrong | Fix them on your own |
| Touch only the sections the designer asked for | "Fix" other sections with the same problem: report them and wait |
| Simulate the whole layout and apply it only with no overlap | Leave anything overlapping, inside or outside the section |
| Follow what the designer changed by hand on a re-run | Undo a manual change of the designer |

## The look

Apply it to every section you organize, replacing any other style. Values are absolute; use them as they are.

| Element | Look |
| --- | --- |
| Section | Fill `#212429`; stroke `#FFFFFF` at 10% opacity, 1 px, inside; corner radius 32. Named after the journey it holds ("Primeiro acesso") |
| Section title | First element inside the section, same text as its name. Poppins Bold 96, line height 128, `#FFFFFF`, at x 256, y 256 |
| Group title | The UI kit’s "Título" component, variant Default (Erro for a group that only holds errors), text in its "Titulo da tela" layer, width = the group’s extent. Without the kit: a vertical stack, gap 24, 122 px tall, text Poppins Medium 60, letter spacing −1.4 px, `#FFFFFF`, over an 8 px `#FFFFFF` bar. Text is verb + object ("Informar CPF") |
| Connector, main | `#4394FF`, solid |
| Connector, "no" | `#CE2F23`, solid |
| Connector, secondary | `#C8CBD0`, solid |
| Connector, return | `#C8CBD0`, dashed 8 / 8 |
| Every connector | 4 px, elbowed, corner radius 24, no cap at the start, arrow at the end. Label: 18 px bold `#FFFFFF` on a pill (radius 100) in the line's color |
| Modal background | A frame the size of the journey's screens, clipping its content: a copy of the origin screen at 0, 0, a `#000000` rectangle at 64% opacity over all of it, and the sheet on top, touching the bottom |
| Annotation | The UI kit's annotation component, 360 px wide, only the sections it uses turned on (see "Annotations") |

Without Poppins, use the closest sans serif in the file (Inter, Roboto) at the same sizes, and say so in the report.

## The grid

| What | Value |
| --- | --- |
| First section | Top-left corner at x 0, y 0 |
| Between sections | 512 px, edge to edge. Main flow continues to the right; branches go below the section they come from |
| Section padding | 256 px on every side, measured to the nearest element. The section grows as much as the flow needs |
| Section title → content | 256 px (group titles at y 640) |
| Group title → elements | 128 px (first row at y 890) |
| Between elements | 128 px, horizontal and vertical, everything included: screens, annotations, cards, diagram elements. With 360 px screens, columns start at x 256 + 488 × n |
| Between group titles on the same row | 256 px |
| Group title → next group title below it | 256 px from the lowest element of the group above |
| Annotation | Its own column, right before the screen it explains, tops aligned, 128 px on each side |

Elements on the same row align by their **top**, whatever their height. Never center a short element against a tall one.

## The journey

Read the flow as a story: where it starts, what it opens, where it ends. Lay it out in that order.

1. **Start, then sub-journeys, then end, only when there are sub-journeys.** A flow where no screen opens several sub-journeys stays as it is: one journey, one row, its existing titles. Never split it into a start and an end. When one screen opens several sub-journeys (cards with "Editar", a menu, a list of tasks), the start group holds everything up to that screen. The sub-journeys are stacked one under the other to its right, each under its own group title, starting at the top row. The end of the journey (review, confirmation, success, errors) is a group on the **top row**, to the right of the widest sub-journey, 256 px after it: never above the sub-journeys.
2. **Every sub-journey returns.** The call to action at the end of each sub-journey ("Salvar", "Confirmar") connects to the first screen of the end group. When several lines go to the same far destination, make them all arrive on the same side (the bottom, when nothing is under it) so they share one vertical instead of crossing each other.
3. **No copy of the card above the sub-journey.** When a sub-journey starts with a copy of the card that opens it, remove the copy. The line to the sub-journey leaves from the card inside the opening screen.
4. **States of one screen** (the same screen for different days, plans, statuses) are one column, stacked 128 px apart, the main one on top. Only the main one gets the lines, unless each state has its own destination.
5. **Errors and alerts start where they are triggered.** An error from loading a screen comes from the action that opens it; an error from saving comes from the step that saves. Put it in the column right of its origin, like any destination. Its line is secondary grey (`#C8CBD0`): red (`#CE2F23`) is only for the "no" answer of a decision.
6. **No section inside a section.** Undo sub-sections: their content stays, under a group title when it is a stretch of the journey, or as states or modals when it is that. Content of a separate section that belongs to the same journey (an entry point, lock screens, an explainer) is brought in, with a title, usually at the start.
7. **Never invent groups.** Keep the group titles the flow already has. When it has none, create a single group title over the whole flow, with the section's name, and suggest a split in the report. The only titles you add are the start and end of a journey with sub-journeys (rule 1), a sub-journey without one, and a branch that needs its own (own goal, 3+ elements or own decisions); each says "(nome sugerido)" so the designer sees it is a suggestion ("Início (nome sugerido)", "Confirmação (nome sugerido)"). The same mark goes on a title you renamed.
8. **Title extent.** A group title covers the full horizontal extent of its group (branches, decisions, annotations, start and end included) and starts at its first element, with no extra margin. A branch with its own title sits under the group it leaves, 256 px below its lowest element, starting in the column right of the origin; it never goes up to the top row. The next title on the same row starts 256 px after everything before it, branches included. Each element belongs to the nearest title above it that covers its x.

Worked examples: [references/rules.md](references/rules.md).

## Connections

1. **Every screen is connected.** Each screen gets a blue line (`#4394FF`) from the call to action that leads to the next one (button, toggle, link, card), arriving at the left of the next screen. The order comes from the screens themselves: the button text, the step number, the field that is filled in the next screen. When nothing says where a screen goes, do not guess: report it.
2. **Inferred lines are reported.** Every line you add is listed in the report as inferred, so the designer can confirm it. A line whose destination you deduced from position alone (an outcome under a success screen, a state) is marked as a guess.
3. **Modals.** A modal (bottom sheet, dialog) that is loose, inside a section or with nothing behind it gets the modal background from "The look", with a copy of the screen that opens it. When the sheet component has its own overlay, turn the overlay off and draw the overlay as a separate layer. The background is context, not a new screen: do not design anything in it. The line into a modal arrives at the **sheet**; lines out of a modal leave from the sheet.
4. **Main path on top.** The main journey is the blue line leaving the origin; with no blue, the destination to the right aligned with the origin; with none aligned, the topmost destination. It is not "the yes".
5. **Destinations go in the column right of their origin,** stacked 128 px apart, in the order they appear now, the main one on top. A branch never sits under its own origin.
6. **Decisions** (a diamond, a node whose text ends in "?", outputs labelled yes/no): the main answer goes right on the same row, yes or no; the other goes in the next column, under the main destination, and leaves the decision from the bottom. When the main destination is in another group, the decision's own height is a ghost screen: the other answer goes at y = decision top + decision height + 128.
7. **Ghost grouping:** a branch that continues to the right, and the non-main answer of a decision, start 128 px below the lowest element of the area above them, from the column where they start to the end of their group. Isolated elements (states, variations) only respect their own column. A branch that rejoins the path only counts the columns up to where it rejoins.
8. **Convergence:** a screen reached by two paths goes in the column after the farthest predecessor. A loop that returns to the path takes the columns between them, on the row below.
9. **Several paths to the same goal:** rows one under the other, start and end aligned. Branches that rejoin are ordered by the number of steps: more steps above.
10. **No false origin:** an isolated element never sits right before, on the same row, an element it does not lead to. Move it below that element.
11. **Links to another flow** (a start/end bubble, a "go to X" node with no "?") go below as secondary destinations, stacked in the order of their triggers on the origin screen.
12. **Sides.** Lines leave the origin from the right (the non-main answer of a decision from the bottom) and arrive at the left of the **whole screen**, never at an element inside it. Set the side yourself; never let the tool pick it. Exceptions, only to avoid a crossing: several lines into one far destination arrive at its bottom (rule 2 of "The journey"); a return arrives at the bottom of its target.
13. **No line over a screen, no crossing.** A line never runs over a screen or an annotation, and two lines never cross. Design tools bend an elbowed line halfway between its ends: when the bend falls on something, move the columns apart (the gap can grow past 128 px), not the line. When a line would leave an element and bend inside its own screen, leave from the edge of the screen instead.
14. **Labels only when they add.** A label that repeats the destination's title, or that the destination already says ("E-mail inválido" on the way to the "E-mail inválido" modal), is removed. Keep labels that state a condition ("SE PEDIR COMPROVANTE"). A label that would sit over a screen is removed and reported.
15. **Unconnected elements** that nothing explains go to the end of the stack of the nearest column, and are reported. Overlapping copies are reported, never deleted.
16. **Priority when rules conflict:** screens untouched > logic > connections > a clear origin for each branch > no line over a screen or crossing > grouping > no overlap > spacing > alignment.

## Annotations

Every rule, observation, business note, tagging or explanation in a flow is an annotation component, placed **in the path**: the line that went to the screen arrives at the annotation, and a line of the same color leaves the annotation for the screen. The annotation takes its own column right before the screen it explains, tops aligned. No post-it, loose note, callout or rule table stays next to a screen.

- **The UI kit:** `Genesis UI Kit`, page "Organização figma" ([annotation component](https://www.figma.com/design/ultbEeKkge1dts1Pxxr6xH/Genesis-UI-Kit?node-id=2015-9345)). Library keys: "Anotação" `28e9d93b48e12f1ff5303ac5b2bb3d406343a791` (360 px wide, grows with its content); "Título" Default `2edb43bd951d9784bd6ec3825c5ac325b0031a7e`, Erro `0920e0b225876ad0af7e7a3cf16f438435dc17a2`. Every group title is a "Título" instance: replace title frames made by hand.
- **Sections:** Regra (business rules, validations, mandatory conditions), Interação (system behavior), Acessibilidade, Conteúdo (text, tone, messages), Desenvolvimento (technical notes), Link, and Tagueamento (Page name, Track stage, Track action). Each has a boolean property: turn on only the ones you fill, turn the others off.
- **Text:** copy the note as it is, without its prefix ("Obs.:", "🔭 Observações:"), into the section that fits (a rule into Regra, a link into Link). Do not rewrite or fix it. A table of rules becomes lines of text in Regra, one row per line.
- **Which screen:** the one the note was attached to or placed over. When the note talks about a field that only appears in another screen of the same stretch, it goes before that screen, and the report says so.
- **Without the component** (no UI kit access, or another tool): a frame with the same structure (`#2C2C2C` fill, radius 16, padding 24, a colored uppercase tag above each text, white text). Say so in the report.
- **Tagging** ("tagueia as telas"): one annotation before each screen, only Tagueamento on.

## Inputs

- **The flow:** a section or page in a design tool (link, selection, name), a screenshot or export, or a written list of screens and connections.
- Nothing else: no spec, tokens or design context. The look and rules above are complete.

## Steps

1. **Inventory (read only).** Top-level elements, sub-sections and their content: id, name, type, x, y, size, first texts, each screen’s call-to-action buttons. Every connector with its origin and destination climbed to the top-level element, label, color, dash and sides. Notes, tables, loose elements and other sections of the same journey. With a Figma connection, read [references/figma.md](references/figma.md) first.
2. **Read the journey.** Real connections first, then the calls to action, then the current position and visual order, then the titles. Find the start, the screen that opens the sub-journeys, the sub-journeys, the end, the states, the modals, the errors and what triggers them.
3. **Plan.** A column/row table for every element, then x, y from the real widths and heights: start, sub-journeys, end, annotations, modal backgrounds, ghost grouping, convergence and titles. List the lines to add, to point at a sheet or annotation, and to remove (labels only). Check that no planned line crosses another or runs over an element.
4. **Simulate, then apply** in one pass: modal backgrounds, annotations, removed copies and sub-sections, positions, titles, connector ends, sides, colors and dash, section size and style. Apply only if nothing overlaps. If the section grew, push what is to the right or below it by the same amount, keeping 512 px. Without write access, stop at the plan (see Output).
5. **Verify.** No overlap; every screen has a line in and out, or is in the report; no designer connection lost; no line over a screen or crossing (screenshot each part); connectors colored by role.
6. **Report, short** (see Output).

## Output

With write access: a screenshot and a short report. Without it: the grid table, the line changes, then the report.

The report has only the parts that have something:

- **What changed:** the structure (start, sub-journeys, end), modal backgrounds, annotations created and which notes they replaced, copies and sub-sections removed, section size before and after.
- **Inferred connections:** every line you added, with origin and destination, guesses marked.
- **For the designer to decide:** screens with no clear next step; suggested titles; notes moved to another screen; labels removed; decisions without yes/no labels, or yes/no on a plain screen; negative questions ("Não tem conta?"); repeated names; empty texts; broken links in notes; loose or duplicated elements.
- **Font or component:** what replaced Poppins or a UI kit component that was not available.

Example grid table (360 × 800 screens):

| Col | Row | Element | x | y |
| --- | --- | --- | --- | --- |
| 1 | 1 | Informar CPF | 256 | 890 |
| 2 | 1 | Anotação (Regra: CPF com 11 dígitos) | 744 | 890 |
| 3 | 1 | Criar senha | 1232 | 890 |
| 3 | 2 | CPF inválido (modal background, sheet over a copy of Informar CPF) | 1232 | 1818 |

## Done when

- [ ] No screen created, resized or changed; modal backgrounds hold only a copy of the origin screen, the overlay and the sheet
- [ ] No connection the designer made was deleted; added lines are listed as inferred
- [ ] Every screen has a line in and a line out, or is in the report
- [ ] Start, sub-journeys and end are in reading order; the end is on the top row, right of the sub-journeys
- [ ] Every note is an annotation in the path, before its screen
- [ ] No line over a screen, no two lines crossing, no label over a screen
- [ ] Every section, title and connector has the look above, in hex and px
- [ ] No two non-connector elements overlap
- [ ] The report lists what the designer must decide, or says there is nothing
