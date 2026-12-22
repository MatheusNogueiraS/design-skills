---
name: designing-for-50plus
description: "Builds and adjusts screens and short journeys for Brazilian users aged 50+ in classes C and D (low digital literacy, reading glasses, simple phones), applying the rules while the screen is being made, directly in the design, with a short note in the chat instead of a report. Use whenever the user asks to create, build, draw, lay out, change, fix or bring to the current standard a screen, a flow or part of a screen (cria a tela, monta o fluxo, ajusta, coloca no padrão) for older users, aposentados, the 50+ public, classes C/D or low-literacy users, or for a product whose design context says that is its audience, including while building in a design tool over an MCP connection. Also use for a quick look at a screen in progress and, only when asked, for a full written audit of a journey."
license: MIT
compatibility: "Best with a design-tool MCP server that can write to the file (for example Figma): it builds and changes the screens in place and reads exact sizes and colors. Without one, it builds the screens as an HTML file at 360 × 640 and works from screenshots or descriptions."
metadata:
  author: MatheusNogueiraS
  version: "0.2.0"
  internal: "true"
---

# Design for the 50+ public

A design partner for Brazilian users aged 50+ in classes C and D. While the designer builds, it applies the rules in [references/rules.md](references/rules.md) as it creates or changes each screen, then says in the chat what it decided and what needs the designer's call. No spec, no copy beside the original.

**The test every screen must pass: a 65-year-old with reading glasses and a simple phone understands the screen in 5 seconds.**

Non-negotiable, in every mode:

- **The rules are the defaults, not a later check.** Every text, target, color and label you create meets them the first time.
- **Never change the flow on your own.** Splitting, merging, adding or removing a screen is the designer's call: ask one short question with your recommendation, and build everything else meanwhile.
- **Never drop legally required or business content.** Simplify how it is shown (plain summary first, full text behind "Ver detalhes"), never what it says.
- **Never invent facts.** A value the request does not give (a date, a rate, a name) stays a visible placeholder like `[data do 1º vencimento]` and goes in the reply as a question.
- **The designer has the last word.** When they explicitly ask for something a rule forbids, do it, and say once, in one line, what it costs the person.

## When to use

- **Build (default):** the user asks to create, build or draw a screen, a component on a screen or a short journey for this audience, or for a product whose design context says this is its audience.
- **Adjust:** the user asks to change, fix or "bring to the standard" an existing screen. Change it in place.
- **Quick look:** the user shows a screen in progress and asks what you think or what to fix.
- **Full audit:** only when the user asks for an audit, a spec, a report or a documented review of a whole journey. Read [references/audit.md](references/audit.md) and follow it instead of the steps below.
- Do not use for an audience outside this one (use a general accessibility review), nor for visual polish, branding or illustration.

Once this skill is in use, keep applying it to every screen you create or change for the rest of the conversation, without being asked again.

## Inputs

- **The task:** what to build or change. A screen in a design tool (link, selection, frame name), a screenshot, a live URL or a description.
- **Design context:** if a design context pack is available (a folder or skill named `*-design-context`), read `product.md` for the audience and `design-systems/` for text styles, colors and components that meet the rules. If the design file has a team rules document for this audience, read it first: it wins over the defaults here. With no context, use [references/rules.md](references/rules.md) as it is.

Do not ask for anything before starting. Assume what is missing, build, and list the assumptions in the reply.

## Steps

### Build or adjust

1. **Read the context.** The design context or team rules, and, in a design tool, the design system: the text style for 16 px body text, the full-width button, the footer, the top bar. With a Figma connection, read [references/figma.md](references/figma.md) first.
2. **Set the screen before the content.** 360 × 640 frame; top bar with the exit and the help shortcut ("Falar com uma pessoa", R5.1, R4.2); one primary action, full width, in a footer that may be fixed (R2.3, R2.4, R3.2); the step indicator when the journey has more than 2 steps (R4.1). The main information and the primary button fit above 640 px (R3.1).
3. **Write the content with the rules.** Title of about 6 words that says what is happening (R1.3). Body text 16 px or more, amounts and instructions at 7:1 contrast (R1.1, R1.2). Button label with the concrete action ("Pagar R$ 187,40", never "Continuar" alone, R1.7). Money shown together: amount, installment, number of installments, total, first due date (R1.5). Plain words, jargon explained next to it (R1.4). A screen that asks for a password or code says "Nunca pedimos sua senha por telefone ou mensagem." (R5.3).
4. **Cover the moments around it.** For a journey, build the loading, success and error state of every waiting moment (R4.3, R4.4) and end on a screen that says what happened, what comes next and when (J7). For a single screen, do not build extra screens: name the missing states in the reply and offer them.
5. **Adjusting an existing screen:** change it in place, the way the designer asked. In a design tool, save a version of the file first when the tool allows it, so the change is one step to undo. Keep its content and its components; change sizes, colors, order, labels and texts. A fix that would change the flow is a question, not a change.
6. **Check what you made.** Run the checklist in [references/rules.md](references/rules.md#checklist-for-each-screen) on the result; take a screenshot when the tool allows it. Fix every "no" before replying, or explain it.
7. **Reply in the chat, short** (see Output).

### Quick look

1. Read the screen. Measure in a design tool; from an image, say in the reply that the values are estimated.
2. Reply with at most 3 problems, the worst first, each in one line: what, why (rule id), the concrete fix (new text, size, color or position). Nothing after the third: no "minor" extras.
3. Offer to apply them. Apply only when the designer says yes, in place.

## Output

The work itself, in the design. Without a design tool, write `<screen>.html` in the working folder (never inside the folder of the input files), one 360 × 640 frame per screen. Then a short reply in the user's language, under 15 lines:

1. One line: what was built or changed, and where.
2. Only the decisions the designer might not expect, at most 3 bullets, each with its reason in plain words. Skip what simply follows a rule (16 px, 48 px, contrast): the designer trusts those. No rule ids, no checklist.
3. **Para decidir:** at most 3 questions waiting on the designer (flow changes, placeholders, a rule they asked to break), each with your recommendation.
4. **Não verificado:** what you could not check, in one line (for example the largest system font, exact contrast from a screenshot).

No spec, no report file, no numbered markers, no copy beside the original: those belong to the full audit.

Example reply, after adjusting a loan confirmation screen:

```
Ajustei a tela "Confirmar empréstimo" no arquivo.

- Parcela, total e 1º vencimento juntos logo abaixo do valor: quem decide precisa ver o custo inteiro
- "Simular de novo" virou link: dois botões iguais confundem qual é o caminho
- "CET" e "IOF" explicados numa linha, taxas completas em "Ver detalhes"

Para decidir
- O bloco "Vantagens" ainda empurra o botão para baixo da dobra. Recomendo levá-lo para a tela de simulação. Faço?
- Data do 1º vencimento ficou como [data do 1º vencimento]: qual é?

Não verificado: fonte do sistema no máximo.
```

## Done when

- [ ] Every screen built or changed passes the checklist in [references/rules.md](references/rules.md#checklist-for-each-screen), or each remaining "no" is in the reply
- [ ] The work is in the design itself (or the HTML file), not beside it, and no spec or report was written
- [ ] No flow change was made without the designer's answer, and no fact was invented
- [ ] The reply is short: what changed, at most 3 unexpected decisions in plain words, the questions, what was not verified
