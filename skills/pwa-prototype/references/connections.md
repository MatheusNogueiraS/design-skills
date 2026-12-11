# Connections

Read this when the preflight shows something missing, or when the design-tool check fails. A tool listed in the agent is not proof that it is signed in: test each one for real.

## How to test and fix

| Connection | Test | If it is missing |
| --- | --- | --- |
| Design tool (Figma) | Call the Figma MCP server's `whoami`, then read the frame the user gave | Add the official Figma MCP server (`https://mcp.figma.com/mcp`) in the agent's MCP or connector settings and sign in. In Claude Code: `claude mcp add --transport http figma https://mcp.figma.com/mcp`, then `/mcp` to sign in. Use the official server, not desktop bridges or console plugins. |
| Design tool (other) | Read the file through that tool's MCP server, if there is one | Work from exported frames or screenshots, and type the tokens by hand into `tokens.css`. Say that fidelity is lower. |
| GitHub | `gh auth status`, or the GitHub MCP server's `get_me` | Install `gh` (https://cli.github.com) and run `gh auth login`, or turn on a GitHub connection in the agent. |
| Hosting | `vercel whoami` (or `netlify status`, `wrangler whoami`), or the host's MCP server | `npm i -g vercel`, then `vercel login`, then `vercel link` in the folder. Netlify and Cloudflare Pages work the same way. GitHub Pages needs only GitHub, but its pages are public. |

## Guiding the user

- One step at a time. Give the exact command or the exact menu path, then wait for the user to confirm before the next step. Run the test again after each fix.
- When the missing piece is someone else's permission (a seat in the design tool, access to the company repository, a seat on the hosting team), write the request ready to send, in the user's language, with what is needed and why:

  ```
  Hi [name]. I am building a clickable prototype of [flow] and I need [edit access to file X / access to repository Y / a seat on team Z] to [read the screens / publish the test link]. Could you grant it?
  ```

- If the user chooses to go on without a connection, write what is pending in the `README` of the prototype.
