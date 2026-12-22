# Working in Figma

Read this when the flow is in Figma and a Figma MCP server that can write is connected. Open a session with `Figma:create_session` and load the server's own skills first (`figma-use` before any write); write with `Figma:use_figma`. This file only says what works and what goes wrong. Use the hex and px values from SKILL.md as they are: do not look for the file's variables or styles.

## Contents

- Read
- Write
- Connectors
- Modal backgrounds
- Annotations
- Verify

## Read

- **Climb to the top level:** from a connector endpoint, walk `parent` until the parent is the Section. That top-level node is the element the rules talk about.
- Record each connector's `connectorStart`, `connectorEnd`, label, stroke color and `dashPattern` before moving anything: this is the list of connections the designer made.
- **Calls to action:** in each screen, the buttons (names with "button", "GButtonList", ".Button") and their texts. They are the origins of the lines to add.
- A decision or link is often an instance of a flow component (names like "Flow", "Decision", "Conditional"): tell them apart by the text ("?" = decision) and by the yes/no labels on their outputs.
- Sub-sections, notes (instances named "Observações", post-its, groups with a single text and an arrow) and tables (groups with rows of text) are listed with their full texts and any hyperlink (`getStyledTextSegments(['hyperlink'])`).

## Write

- **Save a version** of the file before the first change (`Figma:save_file_version`).
- **One script for the whole change.** An error rolls the whole script back: read the state again and run it again. Start each write script with a guard ("if this node is already gone, return") so a retry never applies twice.
- **Moving a Section** (`sec.x = 0; sec.y = 0`) moves its children with it. Children's coordinates are relative to the Section. `appendChild` into another parent keeps the relative x, y: set them again after moving.
- **Resize a Section** with `sec.resizeWithoutConstraints(maxRight + 256, maxBottom + 256)`, over the children that are not `CONNECTOR`. When the Section sits inside another Section, grow that one too and push its siblings.
- **Section style:** `fills = [{type:'SOLID', color:{r:0x21/255, g:0x24/255, b:0x29/255}}]`, `strokes = [{type:'SOLID', color:{r:1,g:1,b:1}, opacity:0.1}]`, `strokeWeight = 1`, `strokeAlign = 'INSIDE'`, `cornerRadius = 32`, each in try/catch.
- **Removing a Section deletes every connector attached to it.** Point those connectors at their new targets first, then remove the Section.
- **Titles:** every group title is an instance of the UI kit's "Título" (`importComponentByKeyAsync('2edb43bd951d9784bd6ec3825c5ac325b0031a7e')`, or the Erro key for a group of errors). A title already made of that component keeps its node: move it and `resize(width, current height)`. A title made by hand is replaced: create the instance at the same place (`section.insertChild(index, instance)`), copy the text into its TEXT layer ("Titulo da tela", Poppins Medium: load the font first), set x, y and `resize(width, instance.height)`, then remove the old one. When the kit cannot be imported, use a vertical auto layout frame (gap 24, no fill) with the text and an 8 px rectangle with FILL width, and say so.

## Connectors

- **Ends:** reassign the whole object, not a field: `c.connectorEnd = { endpointNodeId: id, magnet: 'LEFT' }`.
- **No end inside an instance.** An id that starts with `I` (a layer inside a component instance: the "Editar" row of a card, a button inside a sheet) is rejected with "Invalid endpointNodeId". Use the highest instance that is a real node: the card, the sheet, the button list.
- **New lines:** clone an existing clean connector of the right role (blue, grey, dashed) and set both ends. A clone keeps the style; set the label text to `''` when it has none.
- **Stale routes:** a connector can keep a manual route the API cannot reset (its box does not match its ends after moving). Replace it with a clone of a clean connector with the same ends, role and label, then remove the old one.
- **Routing:** an elbowed line bends halfway between its ends. To move the bend, move the elements. Several lines into one far target share one vertical when they arrive at the same side (`magnet: 'BOTTOM'`).
- **Labels:** the label sits at the middle of the line and cannot be moved; `textBackground` (the pill) is read-only. `c.text.fontName` can be `figma.mixed`: load every font with `c.text.getRangeAllFontNames(0, c.text.characters.length)` before touching the text.
- **Style:** `strokes` with the role's hex, `strokeWeight = 4`, `dashPattern = []` or `[8, 8]` for returns, `connectorLineType = 'ELBOWED'`, `connectorStartStrokeCap = 'NONE'`, `connectorEndStrokeCap = 'ARROW_LINES'`, `cornerRadius = 24`.

## Modal backgrounds

```js
const f = figma.createFrame(); section.appendChild(f);
f.name = '<modal name>'; f.resize(W, H); f.clipsContent = true; f.x = x; f.y = y;
const bg = origin.clone(); f.appendChild(bg); bg.x = 0; bg.y = 0; bg.name = 'bg';
const o = figma.createRectangle(); f.appendChild(o); o.name = 'overlay'; o.resize(W, H);
o.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.64 }];
f.appendChild(sheet); sheet.x = 0; sheet.y = H - sheet.height;
```

- `W, H` are the size of the journey's screens; `origin` is the screen whose action opens the modal.
- **Sheet with its own overlay** (a boolean property such as "Background Overlay"): `sheet.setProperties({[key]: false})`, then `sheet.primaryAxisSizingMode = 'AUTO'` so it hugs its content, then place it at the bottom and add the overlay rectangle behind it (`f.insertChild(f.children.indexOf(sheet), o)`).
- Lines into and out of the modal use the sheet's id.

## Annotations

```js
const comp = await figma.importComponentByKeyAsync('28e9d93b48e12f1ff5303ac5b2bb3d406343a791');
const a = comp.createInstance(); section.appendChild(a); a.name = 'Anotação · <screen>';
const on = {}; for (const [k, v] of Object.entries(a.componentProperties))
  if (v.type === 'BOOLEAN') on[k] = k.startsWith('Regra'); // the sections you fill
a.setProperties(on);
const body = a.findOne(n => n.type === 'TEXT' && n.parent.name === 'CardContent' && /documentar regras/.test(n.characters));
await figma.loadFontAsync(body.fontName); body.characters = text;
```

- Each section has a tag text and a body text inside a `CardContent` frame; the body starts with a `{{…}}` placeholder. Find the body of each section by its placeholder or by the tag before it.
- `importComponentByKeyAsync` fails when the file cannot reach the UI kit library: use the frame described in SKILL.md and say so.
- `setRangeHyperlink` with `{type: 'NODE'}` fails when the node no longer exists: leave the link out and report it as broken.
- Then point the line that went to the screen at the annotation, and add a line from the annotation to the screen.

## Verify

- **Overlap:** rectangle intersection between every pair of non-`CONNECTOR` children of the Section.
- **Connections:** every connection of the inventory still exists (pointed at a sheet or annotation counts), none has an empty end, and every screen has a line in and out or is in the report.
- **Screenshot** each part of the section and look for lines over screens, crossings and labels over screens. To capture one area, create a temporary empty frame over it, `await f.screenshot({ contentsOnly: false })`, then remove it.
