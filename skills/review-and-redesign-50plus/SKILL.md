---
name: review-and-redesign-50plus
description: "Reviews and redesigns screens and whole journeys for Brazilian users aged 50+ in classes C and D (low digital literacy, reading glasses, simple or old phones). Produces an explanatory spec with every problem, its severity and its fix, plus a corrected mid-fidelity copy of the screens next to the original. Use when the user asks to review, audit, fix or redesign a screen, flow or journey for older users, the 50+ public, aposentados, classes C/D or low-literacy users, or shares a design link, Section, screenshots or a description of screens for that audience."
license: MIT
compatibility: "Best with a Figma MCP server that can write to the file (reads exact sizes and colors, writes the spec and the corrected copy beside the journey). Without one, it works from screenshots or descriptions and writes the spec as Markdown and the corrected screens as one HTML file."
metadata:
  author: MatheusNogueiraS
  version: "0.1.0"
  internal: "true"
---

# Review and redesign for the 50+ public

Reviews a screen or a whole journey for Brazilian users aged 50+ in classes C and D, then shows the fix: an explanatory spec and a corrected mid-fidelity copy of the screens, side by side with the original.

**The test every screen must pass: a 65-year-old with reading glasses and a simple phone understands the screen in 5 seconds.**

Non-negotiable:

- **Never edit the original screens.** Every change goes into a copy.
- **Never change the flow on your own.** Splitting, merging, adding or removing a screen is a *flow proposal*: describe it in the spec and ask before you build it.
- **Never drop legally required or business content.** Simplify how it is shown (plain summary first, full text behind "Ver detalhes"), never what it says.
- **Say how you measured.** Values read from the design file are exact; values from an image are estimates and are marked as such. What you could not see goes under "Not verified".

## When to use

- Use when someone asks to review, audit, fix or redesign a screen or a journey for older users, the 50+ public, retirees, classes C and D or people with low literacy, or to check a design "for 50+".
- Use for one screen or a whole journey (a Section, a page, a set of frames, screenshots in order).
- Do not use for an audience outside this one: use a general accessibility review instead. Do not use for visual polish, branding or illustration.

## Inputs

- **Required:** the screens. Any of: a link to a Section, page or frames in a design tool; screenshots in journey order; a live URL; a written description of each screen. For a journey, the order of the screens (connectors, layout order or the order the user gives).
- **Optional:** the goal of the journey, business or legal content that must stay, the design system library to build the copy with.
- **Design context:** if a design context pack is available (a folder or skill named `*-design-context`), read `product.md` for audience details and `design-systems/` for the text styles, colors and components that meet the rules. If the file already has a team rules document for this audience, read it first: it wins over the defaults here. If there is no context, apply the rules in [references/rules.md](references/rules.md) as they are and say so in the spec.

If the screens are missing, ask for them once, then stop. Do not ask for anything else before starting: assume the goal from the screens and write the assumption in the spec.

## Steps

1. **Collect the journey.** List the screens in order (name, size, position). With a design-tool connection, follow the connectors; otherwise use layout order or the order given. For a tool-specific procedure, read [references/figma.md](references/figma.md).
2. **Measure.** For every text: size, weight, color and background, so you can compute contrast. For every tappable element: size and the gap to its neighbour. Note where the 640 px fold falls on a 360 px wide screen. Mark each value as measured or estimated.
3. **Review each screen** with [references/rules.md](references/rules.md):
   1. the 5-second test: from the title, the largest text and the primary button only, write what the person understands and what they need to understand;
   2. the checklist;
   3. every problem as: element, rule broken (with its id), evidence (the measured value), severity, concrete fix. A fix names the new text, size, color or position, never "improve readability";
   4. text rewrites, before and after.
4. **Review the journey as a whole** with the journey checks in [references/rules.md](references/rules.md#journey-checks): number of steps, step indicator, exit and help on every screen, same action with the same label, loading, success and error states for every waiting moment, the final confirmation.
5. **Decide the fixes.** Apply every fix that keeps the flow. Turn every fix that changes the flow into a flow proposal and ask the user before building it; build the rest meanwhile.
6. **Write the spec** following [references/spec-template.md](references/spec-template.md). With a design-tool connection, create it in the same file, next to the journey, and put every decision waiting on the designer (flow proposals, colors outside the design system, legal texts) in a comment anchored on that problem. Without one, write `analise-50plus-<journey>.md` and list those decisions at the end.
7. **Build the corrected copy, mid fidelity:**
   - copy the journey and place the copy beside the original, named `<journey> · proposta 50+`; with no design tool, write `proposta-50plus-<journey>.html`, one 360 × 640 frame per screen;
   - apply the fixes: final texts, real sizes (16 px body, 48 px targets), order and hierarchy, fixed footer, help shortcut, states that were missing;
   - use the design system components when you find them; otherwise grey boxes with a label. No final visuals, no illustrations;
   - put a numbered marker on each changed element, matching the problem number in the spec, and a dashed line at the 640 px fold. Keep markers and fold lines in their own layer so the designer can hide them.
8. **Verify.** Run the checklist again on the copy: every Blocks and Important problem must be gone or explained. Check the original is unchanged. Take a screenshot of the copy when the tool allows it.
9. **Reply** with a short summary in the user's language: the verdict, the top 3 problems, where the spec and the copy are, and the flow proposals waiting for an answer.

## Output

Two linked deliverables and a short reply.

1. **Spec**, in the user's language, structured as [references/spec-template.md](references/spec-template.md): journey summary, journey checks, one section per screen (5-second test, checklist, numbered problems by severity, text before and after), flow proposals, not verified, sources.
2. **Corrected copy**, mid fidelity, beside the original, with numbered markers that match the spec.

Severity is about the effect on the person, not the rule:

| Severity | Meaning |
| --- | --- |
| **Blocks** | The person cannot finish, or risks money, data or a scam |
| **Important** | The person finishes, with effort, doubt or help |
| **Improvement** | Everything else |

Example of one problem in the spec:

```
③ BLOCKS · Installment amount
Rule: R1.1, R1.2, R1.5 · Evidence: 12 px, #A0A0A0 on #FFFFFF (2.6:1), measured
Fix: 16 px, primary text color (≥ 7:1), right under the amount received:
"24 parcelas de R$ 189"
```

## Done when

- [ ] Every screen of the journey has a 5-second test, a full checklist and its problems, each with rule, evidence, severity and a concrete fix
- [ ] The journey checks are answered
- [ ] Every value says whether it was measured or estimated, and what could not be seen is under "Not verified"
- [ ] The spec and the corrected copy exist, next to the original, and every marker number matches a problem in the spec
- [ ] The original screens are unchanged and no flow change was built without the user's answer
- [ ] The checklist passes on the copy, or each remaining "no" is explained
