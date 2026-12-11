# Full audit

Read this only when the user asks for a written audit, a spec or a report of a whole journey. It produces two linked deliverables: an explanatory spec and a corrected mid-fidelity copy of the screens, side by side with the original.

Rules that change in this mode:

- **Never edit the original screens.** Every change goes into a copy.
- **Say how you measured.** Values read from the design file are exact; values from an image are estimates and are marked as such. What you could not see goes under "Not verified".

## Steps

1. **Collect the journey.** List the screens in order (name, size, position). With a design-tool connection, follow the connectors; otherwise use layout order or the order given.
2. **Measure.** For every text: size, weight, color and background, so you can compute contrast. For every tappable element: size and the gap to its neighbour. Note where the 640 px fold falls on a 360 px wide screen. Mark each value as measured or estimated.
3. **Review each screen** with [rules.md](rules.md):
   1. the 5-second test;
   2. the checklist;
   3. every problem as: element, rule broken (with its id), evidence (the measured value), severity, concrete fix. A fix names the new text, size, color or position, never "improve readability";
   4. text rewrites, before and after.
4. **Review the journey as a whole** with the journey checks in [rules.md](rules.md#journey-checks).
5. **Decide the fixes.** Apply every fix that keeps the flow. Turn every fix that changes the flow into a flow proposal and ask the user before building it; build the rest meanwhile.
6. **Write the spec** following [spec-template.md](spec-template.md). With a design-tool connection, create it in the same file, next to the journey, and put every decision waiting on the designer in a comment anchored on that problem. Without one, write `analise-50plus-<journey>.md` and list those decisions at the end.
7. **Build the corrected copy, mid fidelity:**
   - copy the journey and place the copy beside the original, named `<journey> · proposta 50+`; with no design tool, write `proposta-50plus-<journey>.html`, one 360 × 640 frame per screen;
   - apply the fixes: final texts, real sizes, order and hierarchy, fixed footer, help shortcut, states that were missing;
   - use the design system components when you find them; otherwise grey boxes with a label;
   - put a numbered marker on each changed element, matching the problem number in the spec, and a dashed line at the 640 px fold, in their own layer so the designer can hide them.
8. **Verify.** Run the checklist again on the copy: every Blocks and Important problem must be gone or explained. Check the original is unchanged.
9. **Reply** with a short summary: the verdict, the top 3 problems, where the spec and the copy are, and the flow proposals waiting for an answer.

Example of one problem in the spec:

```
③ BLOCKS · Installment amount
Rule: R1.1, R1.2, R1.5 · Evidence: 12 px, #A0A0A0 on #FFFFFF (2.6:1), measured
Fix: 16 px, primary text color (≥ 7:1), right under the amount received:
"24 parcelas de R$ 189"
```

## Done when

- [ ] Every screen has a 5-second test, a full checklist and its problems, each with rule, evidence, severity and a concrete fix
- [ ] The journey checks are answered
- [ ] Every value says whether it was measured or estimated, and what could not be seen is under "Not verified"
- [ ] The spec and the corrected copy exist, next to the original, and every marker number matches a problem in the spec
- [ ] The original screens are unchanged and no flow change was built without the user's answer
