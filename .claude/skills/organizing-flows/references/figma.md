# Working in Figma

Read this when the flow is in Figma and a Figma MCP server that can write is connected. Open a session with `Figma:create_session` and load the server's own skills first (`figma-use` before any write); write with `Figma:use_figma`. This file only says what works and what goes wrong. Use the hex and px values from SKILL.md as they are: do not look for the file's variables or styles.

## Read

- **Climb to the top level:** from a connector endpoint, walk `parent` until the parent is the Section. That top-level node is the element the rules talk about.
- Record each connector's `connectorStart`, `connectorEnd`, label, stroke color and `dashPattern` before moving anything: this is the count to match at the end.
- A decision or link is often an instance of a flow component (names like "Flow", "Decision", "Conditional"): tell them apart by the text ("?" = decision) and by the yes/no labels on their outputs.

## Write

- **Save a version** of the file before the first change (`Figma:save_file_version`).
- **Moving a Section** (`sec.x = 0; sec.y = 0`) moves its children with it. Children's coordinates are relative to the Section.
- **Resize a Section** with `sec.resizeWithoutConstraints(maxRight + 256, maxBottom + 256)`, over the children that are not `CONNECTOR`.
- **Section style:** `fills = [{type:'SOLID', color:{r:0x21/255, g:0x24/255, b:0x29/255}}]`, `strokes = [{type:'SOLID', color:{r:1,g:1,b:1}, opacity:0.1}]`, `strokeWeight = 1`, `strokeAlign = 'INSIDE'`, `cornerRadius = 32`, each in try/catch.
- **Titles:** an existing title (text or instance) keeps its node: move it and `resize(width, current height)`. A missing one is created as described in "The look": a vertical auto layout frame (gap 24, no fill) holding the text and an 8 px rectangle with FILL width. Load the font first (`loadFontAsync({family:'Poppins', style:'Medium'})`); check it exists with `listAvailableFontsAsync()`.
- **Connectors:** reassign the whole object, not a field: `c.connectorEnd = { endpointNodeId: frameId, magnet: 'LEFT' }`; the origin keeps its `endpointNodeId` and gets `magnet: 'RIGHT'` (or `'BOTTOM'` for the non-main answer of a decision). To free a destination stuck to an inner element, use the id of the top-level frame.
- **Connector style:** `strokes` with the role's hex, `strokeWeight = 4`, `dashPattern = []` or `[8, 8]` for returns, `connectorLineType = 'ELBOWED'`, `connectorStartStrokeCap = 'NONE'`, `connectorEndStrokeCap = 'ARROW_LINES'`, `cornerRadius = 24`.
- **Connector labels:** `c.text.fontName` can be `figma.mixed`. Load every font with `c.text.getRangeAllFontNames(0, c.text.characters.length)` before touching the text. Long labels do not fit a 128 px gap: suggest 1–2 words in the report instead of rewriting them.
- **Creating a connector,** only when the designer asks: clone an existing one and change its ends and style.
- **One script for the whole layout.** An error rolls the whole script back: check the state and run again.

## Verify

- **Overlap:** rectangle intersection between every pair of non-`CONNECTOR` children of the Section.
- **Connections:** count connectors and compare origin/destination pairs with the inventory.
- **Screenshot** the Section and look at it before replying.
