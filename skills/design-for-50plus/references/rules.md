# Rules for the 50+ public, classes C and D

Each rule has an id: cite it in the spec. A team rules document or the design context pack overrides any value here.

## Who this is for

Brazilians aged 50 or more, in classes C and D:

- Many read with difficulty: about half of people aged 50 to 64 are functionally illiterate. They read word by word and do not scan; scrolling makes them lose their place.
- Many see with difficulty and read with glasses. Text that is small and light grey is the most common problem on phones.
- Many use only the phone to go online, often a simple or old Android, with a small screen, little memory and a slow connection, and with the system font made larger.
- Fear of scams is the main insecurity in money apps. They trust a person more than a screen.
- The budget is tight: every installment matters, so amounts must always be clear.
- They are slower (about 40% slower than younger adults in usability tests) and make more taps by mistake.

Evidence and links: [sources.md](sources.md).

## The 5-second test

Look only at the title, the largest text and the primary button, as if for 5 seconds. Write:

- **What the person understands:** in their words.
- **What they need to understand:** what is happening, what it costs or asks of them, what the button will do.

It passes when the two match. When they do not, the fix usually is to cut text, change the title or the button label, or split the screen (a flow proposal).

## R1 Reading and language

- **R1.1 Text size.** Body text 16 px or more. 14 px only for secondary text of low hierarchy (a caption, a helper under a field). Never 14 px for amounts, dates, deadlines, instructions, errors or consequences. Never below 14 px.
- **R1.2 Contrast.** All text 4.5:1 or more against its background (WCAG 1.4.3). Amounts, instructions and errors 7:1 or more (WCAG 1.4.6). No light grey for information. Field borders and meaningful icons 3:1 or more (WCAG 1.4.11).
- **R1.3 Title.** About 6 words at most. It says what is happening or what to do, not the name of a feature.
- **R1.4 Support text.** At most 2 lines at 360 px. One idea per sentence. Everyday words. No acronym or jargon without a plain explanation next to it ("CET", "a.m.", "IOF", "portabilidade").
- **R1.5 Money.** Before a decision, show together and in the same size class: the amount received, the installment, the number of installments, the total paid and the first due date. Write amounts the way people say them: "24 parcelas de R$ 189". Never hide one of them behind a link or an accordion.
- **R1.6 Form of text.** No all caps for sentences, no italics or text over images for information, no centered paragraphs longer than 2 lines.
- **R1.7 Button label.** The label says the concrete action and its result: "Pegar R$ 3.000", "Enviar foto", "Falar com uma pessoa". Never "Continuar", "OK", "Prosseguir" or "Avançar" alone.

## R2 Touch

- **R2.1 Target size.** Every tappable element 48 × 48 px or more (about 1 cm, NN/g; Material 48 dp; WCAG 2.5.5 asks 44).
- **R2.2 Spacing.** 12 px or more between two targets.
- **R2.3 Primary button.** Full width of the content area.
- **R2.4 One primary action per screen.** Secondary actions are text links or outline buttons. A destructive action never sits next to the primary with the same weight.
- **R2.5 No hidden gestures.** Swipe, long press, pinch or double tap are never the only way to do something: there is a visible button (WCAG 2.5.1).
- **R2.6 Icons.** Every icon that acts has a text label. Meaning never relies on color alone (WCAG 1.4.1).

## R3 Small screens and simple phones

- **R3.1 Design for 360 × 640.** The main information and the primary button show without scrolling.
- **R3.2 Footer.** The buttons sit in a footer separate from the content, and the footer may be fixed.
- **R3.3 Larger system font.** The screen still works with the system font at its largest: no clipped or overlapping text, no fixed-height text containers, buttons grow with their label (WCAG 1.4.4, 1.4.10).
- **R3.4 Light screens.** No heavy animation, autoplay video or large images. Prefer light illustrations or none. Every wait shows progress and what is happening.

## R4 Steps and feedback

- **R4.1 Short journeys.** Each step must earn its place. Show the step ("Passo 2 de 4") when the journey has more than 2 steps.
- **R4.2 A way out.** Every screen has an exit: back, close or "Agora não". An action that is hard to undo asks for confirmation in plain words that state the consequence.
- **R4.3 Every state answers.** Loading says what is happening; success says what happens next and when; error says what went wrong.
- **R4.4 Errors.** Every error message says what happened and the next step, next to the field, in plain words, without blaming the person. Never a code alone.
- **R4.5 Forms.** One question per screen when possible. Keep what was typed after an error. Numeric keyboard for numbers. No time limit, or warn and allow more time (WCAG 2.2.1).
- **R4.6 No memory needed.** Before confirming, show a summary of what was chosen. Do not ask the person to remember a value from a previous screen.

## R5 Safety and human help

- **R5.1 Human help in sight.** A help shortcut at the top of every screen, such as "Falar com uma pessoa", saying the channel (chat, phone, WhatsApp, store).
- **R5.2 Who is on the other side.** Say who the person is dealing with: an attendant, a store, a partner agent, with a name or role.
- **R5.3 Passwords.** Never ask for a password or code through an external channel. On screens that ask for a password or code, say: "Nunca pedimos sua senha por telefone ou mensagem."
- **R5.4 Data.** One plain sentence on what happens with the data, without alarm.
- **R5.5 Before money moves or a contract is signed.** A summary, an explicit confirmation and a way to cancel.
- **R5.6 No pressure.** No pre-checked paid extras, no countdowns, no hidden way to say no.

## Checklist for each screen

| Question | If no |
| --- | --- |
| Does the person understand the screen in 5 seconds? | Cut text or split the screen (flow proposal) |
| Does the title say what is happening? | Rewrite the title (R1.3) |
| Does the button say what will happen? | Replace "Continuar" with the concrete action (R1.7) |
| Are text and targets at the minimum size? | 16 px body, 14 px only for low-hierarchy text, 48 px targets (R1.1, R2.1) |
| Is all text readable against its background? | Fix the color to reach 4.5:1, or 7:1 for amounts (R1.2) |
| Does the primary button show without scrolling at 360 × 640? | Shorten the content or fix the footer (R3.1, R3.2) |
| Is there only one primary action? | Make the others links or outline buttons (R2.4) |
| Can the person go back or give up without fear? | Add an exit (R4.2) |
| Is human help in sight? | Add the help shortcut (R5.1) |
| Does it still work with the system font at its largest? | Let containers grow (R3.3) |

## Journey checks

- **J1 Steps.** Count the screens from start to goal. Mark any step that could be cut or merged as a flow proposal.
- **J2 Step indicator.** Present when the journey has more than 2 steps, and consistent.
- **J3 Consistency.** The same action has the same label and position on every screen.
- **J4 Help.** The help shortcut is on every screen.
- **J5 Exits.** Every screen has an exit, and going back keeps what was typed.
- **J6 States.** Every waiting moment (sending, checking a document or a photo, approval) has a loading, a success and an error screen. List the missing ones.
- **J7 End.** The last screen confirms what happened, what comes next and when, and where to find it later.
