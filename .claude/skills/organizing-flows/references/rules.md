# Worked examples

Read this when a flow has decisions, branches that continue, paths that rejoin or branch titles. In the grids, each number is an element, `0` is an empty cell, and each row is a row of the canvas. All screens are 360 × 800 and decisions 360 × 240 unless said otherwise; main row at y 890.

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

## Annotations

An annotation belongs to the destination of its only outgoing connector; with none, to the element right of it on the same band. Annotation and element are one block that takes one column, with the 128 px gap between blocks. A connector arriving at the annotation counts as arriving at the element. The annotation → element line has the role of the line that arrives at the annotation and always leaves from the right. An annotation with no owner is reported and treated as a normal element.

## Branch titles

"Acompanhar pedidos" leaves from "Validar pedidos" and is wider than it. Its title sits under "Validar pedidos", 256 px below its lowest element, starting in the column right of the origin. The next top-row title, "Escolher entrega", starts 256 px after the end of "Acompanhar pedidos", so main-path lines never cross the branch.

Suggest a branch title (do not create one) when the branch has its own goal, 3 or more elements or its own decisions, or is the path of a different kind of user to the same goal.

## The section grows

A section grows as much as the organized flow needs. When it would touch something, push that and everything after it by the amount it grew, keeping 512 px: to the right when it grew wider, down (same column) when it grew taller.
