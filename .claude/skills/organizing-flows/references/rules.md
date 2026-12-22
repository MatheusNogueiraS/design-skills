# Worked examples

Read this when a flow has decisions, branches that continue, paths that rejoin, sub-journeys, notes, loose modals or lines that cross. In the grids, each number is an element, `0` is an empty cell, and each row is a row of the canvas. All screens are 360 × 800 and decisions 360 × 240 unless said otherwise; main row at y 890.

## Contents

- "To the right" is the set of destinations, not the nearest y
- Empty space keeps the origin clear
- Decision with "no" as the main journey
- Decision whose main answer is in another group
- Ghost grouping
- Convergence and loops
- A sibling already placed by another path
- Annotations in the path
- Branch titles
- A journey with sub-journeys
- Modal background
- Lines that must not cross
- The section grows

## "To the right" is the set of destinations, not the nearest y

Found:

```
0 0 0 2
1 1 1 3
0 0 0 4
0 0 0 5
```

`3` is aligned with `1`, but `2, 3, 4, 5` are the set to its right: keep their order.

```
1 1 1 2
0 0 0 3
0 0 0 4
0 0 0 5
```

## Empty space keeps the origin clear

`2 2` comes from `1 1 1`; `4 4` does not lead to `2 2`.

```
Keep                Avoid
1 1 1 0 0           1 1 1 0 0
0 0 0 2 2           0 4 4 2 2
0 4 4 0 0           0 0 4 0 0
0 0 4 0 0
```

The right-hand version says `2 2` comes from `4 4`. A ghost screen is only a number in the math: never draw a frame or layer for it.

## Decision with "no" as the main journey

"Já tem conta?" → Não → "Informar dados" is the sign-up journey (blue line); Sim → "Ir para Login" is secondary.

```
Já tem conta?   Não: Informar dados
0               Sim: Ir para Login
```

"Não" stays on the row and leaves from the right; "Sim" goes under it and leaves the decision from the bottom. Report it only if the question is negative ("Não tem conta?"), never for being "no".

## Decision whose main answer is in another group

"CPF validado?" at y 890 (height 240); its "yes" opens the next group. The "no", "Erro genérico", goes in the column right of the decision at y 890 + 240 + 128 = 1258, not under some tall screen of the next group.

## Ghost grouping

Group "Validar identidade": the main row ends with a screen whose bottom is 1690, and a branch in column 4 ends at 2618. A branch that starts in column 2 and continues right goes at 2618 + 128 = 2746, even in columns it does not use yet, so it never collides if the upper branch grows. An isolated state of column 2 (no continuation, not a "no") only looks at column 2: 890 + 800 + 128 = 1818.

Ghost grouping stops at the group title. That is why a long main path is split into titles: an error can sit next to its decision instead of under the whole journey.

## Convergence and loops

"Preparar selfie" leads straight to "Aviso da câmera" and also to a tips carousel (Luz → Óculos → Enquadrar) that returns to "Aviso da câmera". The Aviso goes in the column after "Enquadrar"; the carousel takes the columns between them, on the row below. The carousel only counts the columns up to the Aviso for ghost grouping.

```
Preparar  0     0      0         Aviso
0         Luz   Óculos Enquadrar 0
```

## A sibling already placed by another path

"Câmera bloqueada" (row 2, y 1818) leads to a decision that is already on row 1, placed from another path, and to "Falha na foto". The decision is not a reference for stacking: "Falha na foto" uses the origin's ghost screen, y 1818 + 800 + 128 = 2746.

But when the already-placed destination is on **another row** (the line goes back up), the place right of the origin is free: the next isolated destination goes right of the origin, tops aligned. Going below would put it next to a screen that is not its origin.

## Annotations in the path

A note "Campos opcionais não passam por validação" sits over "Dados pessoais", which is reached from the "Editar" card of "Meu perfil".

```
Before                          After
        [note]                  
Meu perfil → Dados pessoais     Meu perfil → [Anotação: Regra] → Dados pessoais
```

The line that went to "Dados pessoais" now ends at the annotation; a new line of the same color leaves the annotation for the screen. The annotation takes its own column (360 px + 128 px), tops aligned with the screens. An existing annotation that already has a line out belongs to that line's destination; one with no owner is reported and treated as a normal element.

A note about a field that only appears in a later screen (the TIN field that shows when a toggle is on) goes before that later screen, and the report says it moved.

## Branch titles

"Acompanhar pedidos" leaves from "Validar pedidos" and is wider than it. Its title sits under "Validar pedidos", 256 px below its lowest element, starting in the column right of the origin. The next top-row title, "Escolher entrega", starts 256 px after the end of "Acompanhar pedidos", so main-path lines never cross the branch.

Add a branch title marked "(nome sugerido)" when the branch has its own goal, 3 or more elements or its own decisions, or is the path of a different kind of user to the same goal, and list it in the report.

## A journey with sub-journeys

"Meu perfil" lists four cards, each with "Editar": Dados pessoais, Contato, Endereço, Renda. After any edit the person reviews and confirms.

```
Início (nome sugerido)   Dados pessoais ............   Confirmação (nome sugerido)
Login  Lock  Meu perfil  [card] → Dados → Salvar ──┐   Revisar  Modal  Sucesso
                         Contato ...................│      ▲            Pendente
                         [card] → Contato → SMS ────┤      │            Erro
                         Endereço ..................│      │
                         [card] → CEP → ... ────────┤      │
                         Renda .....................│      │
                         [card] → Renda → ... ──────┴──────┘ (all arrive at the bottom of Revisar)
```

- Each line to a sub-journey leaves from its card inside "Meu perfil"; the copy of the card that sat above each sub-journey is removed.
- The sub-journeys start at the top row (title at y 640) and stack down, 256 px between the lowest element of one and the title of the next.
- "Confirmação" starts 256 px after the widest sub-journey (a branch such as "Pedir comprovante" under "Endereço" counts), on the top row.
- The four "Salvar" lines arrive at the **bottom** of "Revisar": they share its center vertical. Arriving at the left, each would bend at its own halfway point and they would cross.

## Modal background

"Telefone inválido" is a section holding only a bottom sheet, 360 × 320, triggered by "Continuar" in "Contato" (360 × 800).

1. Create a frame 360 × 800, clipping content, at the modal's place in the grid (the column right of "Contato", under the main destination).
2. Inside, from back to front: a copy of "Contato" at 0, 0; a `#000000` rectangle at 64%, 360 × 800; the sheet at x 0, y 800 − 320 = 480.
3. Remove the empty section. The line from "Continuar" arrives at the left of the **sheet**.

The copy is only context: never edit it. A modal frame that already has a background keeps it; only the line moves to the sheet.

## Lines that must not cross

The elbow of a line bends halfway between its ends. A long screen with notes on its left, reached from a column further left: the bend falls on the notes. Move the long screen's column right until the halfway point is in the empty gap, or turn the notes into an annotation in the path, which frees that gap.

## The section grows

A section grows as much as the organized flow needs. When it would touch something, push that and everything after it by the amount it grew, keeping 512 px: to the right when it grew wider, down (same column) when it grew taller.
