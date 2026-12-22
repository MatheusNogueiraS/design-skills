# Working in Figma

Read this when the screens are in Figma and a Figma MCP server is connected. The server's own skills carry the Plugin API: load them first (`figma-use` before any write, `figma-spec` before creating the spec). This file only says what to do and what goes wrong. Everything here applies to building and adjusting; the last section adds what only the full audit needs.

## Read

1. Open a session on the file (`Figma:create_session`), then read the Section or frames the user gave: names, sizes, positions, connectors (climb from a connector's endpoint to the top-level frame).
2. For each text node: `fontSize`, `fontName`, `fills`, and the fill of the nearest ancestor with a solid fill, to compute contrast. Text with mixed styles: read each range.
3. For each instance or frame with a reaction or a connector: its width and height, and the gap to the nearest other tappable element.
4. Take a screenshot of each screen for the 5-second test.
5. Look for a team rules document in the file (a spec or a text frame about the 50+ public) and for text styles and components from the design system.

## Write

- **Build and adjust in place.** The designer asked for the change: make it on the screen itself. Before changing an existing screen, save a version of the file (`Figma:save_file_version`) so the change is one step to undo. New screens go next to the ones they follow, in journey order, built with the file's design system instances and auto layout.
- **Detaching changes the node id.** `detachInstance()` returns a new frame with a new id, so the link the designer gave stops pointing at the screen: give them the new id in the reply.
- **Screens with scrolling content keep a fixed height.** A screen often clips a very long child (a contract, terms) to its fixed height. Never switch it to hug: when you add content, grow the fixed height by what you added and move any absolutely positioned footer to the new bottom.
- **Screens are often layers inside a larger instance** (one instance per step holding several screens). To add rows to such a screen, detach only its top level (`detachInstance()`) so you can insert new rows, and keep the nested design system instances linked.
- **Work one screen per script.** An error rolls back the whole script: check the state and run again.
- **Texts:** load every font in the node before editing (`getRangeAllFontNames` then `loadFontAsync`). Apply the design system text style when there is one for 16 px body or 14 px secondary text. A library text style may not expose its `fontName` (loading it fails with "Cannot unwrap symbol"): load the font families the screen already uses, then apply the style.
- **Components:** import from the library by key. Component properties carry a suffix (`Label#102:18`): find the key by the part before `#`. When a variant combination does not exist, setting it throws: use try and a fallback value. `swapComponent` keeps old overrides: capture properties, `resetOverrides()`, reapply.
- **Sizing:** set `layoutSizingHorizontal` only after the node is inside an auto layout parent. Replace fixed widths inherited from the old layout with FILL or HUG, so text can grow with a larger system font.
- **No component available:** a grey rectangle with a label (for example "Ilustração leve" or "Campo: CPF") at the real size.
- **Recolor by role, never by hex across the screen.** A brand color (the button orange) is usually also in the logo and in selected checkboxes: change it only on buttons and links, then check the logo is untouched.
- **Disabled is a variant, not a color.** A disabled button is usually a component property (for example `behavior=disabled`): switch the variant to the regular state and reapply the label, instead of repainting it.
- **Longer text in a fixed-width node breaks the layout** (a narrow counter becomes a vertical column of letters). Hide the old node and add a new text in the auto layout parent with FILL width and `textAutoResize = 'HEIGHT'`.
- **Forced uppercase lives in `textCase`.** Changing the characters is not enough: set `textCase = 'ORIGINAL'`.
- **To add an item to a list, clone the item, not its text.** Climb from the text to the node that holds icon and text together, and clone that into the list.
- **Some fixes live inside a component** (a footer that lays out two buttons side by side). Change what the instance exposes (labels, sizes), and describe the layout change in the spec as a change to the component.
- **New screens** that change the flow are built only after the user says yes.

## Verify

- Screenshot each screen you built or changed and run the checklist again.
- Check that nothing outside the screens you were asked about changed (a recolor by role can reach a logo or a shared component).

## Full audit only

- **Never touch the original.** Create a new Section to the right of the original with a clear gap (512 px works), named `<journey> · proposta 50+`, and clone the screens into it. Count the original's nodes before and after: the number must not change.
- **Clone the journey, not the whole Section,** when the Section holds dozens of error and state screens: review and copy the path the user asked for, and list the rest under "Not verified".
- **Spec:** create it with `figma.spec.createOnCanvasAsync` (load the `figma-spec` skill first) and place it to the right of the proposal Section. If `figma.spec` is undefined, the plan has no Specs: write the spec as a text frame and say so.
- **Decisions go in spec comments.** Use `figma.spec.comments.create`, anchored on the problem text, for every flow proposal and every value the designer or the brand must approve (a color outside the design system, a legal text). Comments on the canvas itself cannot be created through the API.
- **Markers:** for each fix, a small numbered circle at the top right of the changed element, plus a dashed line at y = 640. Put them in a frame named `Marcadores 50+` inside each screen, with `layoutPositioning = 'ABSOLUTE'` and the screen's size, so they move with the screen and hide together.
- New screens from a flow proposal end in `· nova`.
- Compare the original Section with its state before the work (node count, names): nothing changed.
