# Codebase

Read this when starting a new prototype, or when adding a screen, a flow rule or a scenario. In an existing prototype, follow what is already there when it differs from this file.

## Stack

- Vite + React + TypeScript, built as a static single-page app.
- Styles in CSS, with variables generated from the design tokens in `src/tokens/tokens.css`. Components follow the design system of the design file; no generic UI library.
- **No backend and no real API.** Data is fictional and obviously fake. Camera, biometrics and document upload are simulated: the result comes from the scenario.

## Folders

```
src/app/        App.tsx (FlowRunner: shows the screen of the current step), app.css, transitions.css
src/flow/       types.ts, flow.ts (steps and conditions), engine.ts (next, back, evaluates rules)
src/scenarios/  scenarios.ts (test profiles)
src/screens/    one folder per section of the design file (01-welcome/, 02-identification/...)
src/components/ design system components (Button, Header, Input, BottomSheet...)
src/tokens/     tokens.css
public/         manifest.webmanifest, icons/
docs/           flow, scenarios and the decisions of the project
```

## The flow engine decides navigation

- A screen only calls `next()`, `next('option')` or `back()`. `flow.ts` resolves the destination from the scenario context.
- Navigation lives in state (a stack of steps), not in the URL. Back is always a `pop`, and any static host works.
- Conditions live in `flow.ts`. Each rule is a list where the first match wins, with a comment stating the business rule:

  ```ts
  next: [
    // Rule: people who already have an account skip account opening
    { when: (c) => c.hasAccount, goTo: 'create-password' },
    { goTo: 'open-account' },
  ]
  ```

## Scenarios

- Each test profile is an object in `scenarios.ts`. It is activated by a fictional value typed in the flow (for example a test ID number); any value outside the list uses the default scenario.
- Each decision node (diamond) in the design file becomes a boolean named after the diamond's text, in camelCase.
- A new rule is one line of configuration. Variations of a rule use the context, never a duplicated screen.

## Tests

`npm test` runs the flow and scenario rules with `node --test`, with no extra dependency (Node 22.18 or newer runs `.ts` files directly). Every rule has a test that walks a scenario through it.
