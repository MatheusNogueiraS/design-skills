---
name: building-pwa-prototypes
description: "Builds and publishes clickable prototypes from a design file that open on a phone like an installed app (PWA): full screen, own icon, status bar in each screen's color, app-like transitions, a flow with conditional rules and test scenarios. Checks first that the working folder has everything running (Node, git, GitHub, design-tool connection, hosting). Use when starting a new prototype, turning a prototype into an app on the home screen (protótipo, PWA, instalar na tela inicial), fixing the phone status bar (white band, colored or blurred top), adding screen transitions, adding a flow rule or a test scenario, or publishing the prototype (GitHub, Vercel or another host)."
license: MIT
compatibility: "Needs Node.js 22.18+ and git. Best with the official Figma MCP server (reads screens, texts and tokens); without it, works from exported frames or screenshots with tokens typed by hand. Publishing needs GitHub (gh CLI or a GitHub MCP connection) and a static host: Vercel, Netlify or Cloudflare Pages (CLI or MCP), or GitHub Pages."
metadata:
  author: MatheusNogueiraS
  version: "0.1.0"
  internal: "true"
---

# PWA prototype from a design file

Builds a clickable prototype as a static site that, installed on the home screen, behaves like the real app: full screen, its own icon, the status bar in the color of each screen, and app-like transitions. The design file is the source of truth for visuals and texts.

**Check before you build.** The first thing in every conversation, before any code: run the preflight and test the design-tool connection. A tool that shows up in the agent is not proof that it is signed in.

## When to use

- Use when starting a prototype, continuing one, adding screens, rules or scenarios, making it installable, fixing the status bar or the top spacing on a phone, adding transitions, or publishing it.
- Do not use for production apps with a real backend, or for a single static mockup that nobody will open on a phone.

## Inputs

- **The design:** a link to the file and the first page or frame. Without a design-tool connection: exported frames or screenshots in flow order.
- **The prototype's name,** shown under the icon. The full name includes "protótipo" (or "prototype"), so nobody mistakes it for the official app.
- **The repository:** new or existing, public or private.
- **The host:** Vercel, Netlify, Cloudflare Pages or GitHub Pages.
- **Design context:** if a design context pack is available (a folder or skill named `*-design-context`), read `design-systems/` for tokens and components.

## Steps

1. **Preflight, always first.**
   1. Run `node <this skill's folder>/scripts/preflight.mjs` from the working folder. It reads only, and reports Node, npm, git, GitHub, hosting and what is already in the folder.
   2. Test the design tool yourself: call the design-tool MCP server's identity tool (for Figma, `Figma:whoami`).
   3. Show the user one short table: each check, its state as the tool reported it, and the fix for what is missing. Never call the folder ready while a check the task needs is missing or a warning is open.
   4. **Block only on what the task needs.** Building needs Node, npm and the design (or its fallback). Publishing also needs GitHub and the host. Report the rest and go on.
   5. For each missing piece, guide the user one step at a time and test again after each one; read [references/connections.md](references/connections.md). If they choose to go on without it, note it in the prototype's `README`.
2. **Ask, in one message, only what the preflight did not answer:** the design link, the name, the repository (new or existing, public or private) and the host. An existing remote or a linked host project already answers its question. Then read the first frame through the design tool to prove access to that file.
3. **Existing prototype?** If the preflight found a Vite project with `src/flow`, continue in it and follow its structure. Never scaffold over it.
4. **Base:** set up or extend the codebase as in [references/codebase.md](references/codebase.md): the flow engine decides navigation, rules live in `flow.ts` with a business-rule comment, scenarios in `scenarios.ts`, `npm test` covers every rule.
5. **Screens, faithful to the design.** Before building or changing a screen, read it from the design tool (design context and a screenshot). Tokens come from the design file's variables into `tokens.css`. Use the design's texts; a missing one gets a provisional text marked `// TODO copy`. The base frame is 360 × 800; check 360 × 640 too. On a desktop (600 px wide or more), show the prototype in a 360 × 800 device frame, centered. Do not render the status bar drawn in the design: the phone draws its own.
6. **Make it an app:** manifest, icons, installed-app detection and the status bar, as in [references/app-shell.md](references/app-shell.md).
7. **Motion:** transitions between screens and touch feedback, as in [references/motion.md](references/motion.md).
8. **Verify and publish.**
   1. Run `npm test`, `npm run build` and `npm run preview`.
   2. Make small commits on a branch, with messages in the user's language. Each branch gets a preview link from the host; `main` gets the production link.
   3. Vercel settings: framework Vite, build `npm run build`, output `dist`.
   4. Give the user the link and the install steps for iPhone and Android.

## Output

- The prototype in the working folder, committed on a branch, with a `README` that holds:
  - the link and how to install it on a phone;
  - the scenarios and the test data that activates each one;
  - what is pending.
- The published preview link.
- A short reply: what changed, the link, how to test it, and what is still pending (for example, a connection the user chose to skip).

## Done when

- [ ] The preflight ran and the design tool was tested before any code, and every missing piece the task needs was fixed, or skipped by the user and noted in the `README`
- [ ] `npm test` passes, and every rule in `flow.ts` has a business-rule comment and a test
- [ ] The installed app opens full screen, with the right icon and name
- [ ] The status bar is right on every screen on iPhone and Android (the criterion in [references/app-shell.md](references/app-shell.md))
- [ ] Transitions are smooth and back works on every screen
- [ ] The layout was checked at 360 × 800 and 360 × 640, and every scenario was walked from start to end
