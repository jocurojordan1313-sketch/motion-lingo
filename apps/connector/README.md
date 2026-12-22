# Chamotion Lingo connector (MCP server)

Gives Claude (and any MCP client) the Chamotion Lingo term library. It runs no AI and needs no API key:
the person's own Claude account does the thinking, this server only supplies the vocabulary. Everything is read-only.

## Tools

| Tool | What it does |
|---|---|
| `coach_prompt` | Finds vague wording, goals and feelings in a prompt and suggests precise terms with reasons, demo links, recipes and an improved prompt. `pickiness`: light, balanced (default) or eager. |
| `search_terms` | Word search over names, other names and descriptions, optionally in one category. |
| `get_term` | Full entry for one term by id, name or another name ("American night" finds Day for night). |
| `list_categories` | Categories, term counts and the books each draws on. |
| `find_recipe` | Step-by-step technique recipes for an effect goal ("make a hit feel heavy"). |

Prompt: `prompt_review` asks Claude to coach a prompt and wait for a yes before running it.

Each term links to its looping demo in the web app. Set `CHAMOTION_APP_URL` to change where those links point.

## Use it locally (Claude Desktop or Claude Code)

Needs Node 22 or later and this repo cloned.

Claude Code:

```
claude mcp add chamotion-lingo -- node --experimental-strip-types /path/to/repo/apps/connector/src/stdio.ts
```

Claude Desktop: Settings > Developer > Edit config, then add:

```json
{
  "mcpServers": {
    "chamotion-lingo": {
      "command": "node",
      "args": ["--experimental-strip-types", "/path/to/repo/apps/connector/src/stdio.ts"]
    }
  }
}
```

## Use it in claude.ai (remote connector, hosted free on Cloudflare Workers)

`src/worker.ts` is the same connector for Cloudflare Workers (config in `wrangler.toml` at the repo root, so a
clean `npm ci` installs the whole workspace). The Workers Free plan needs no card and never bills: past
100,000 requests a day, extra requests fail until midnight UTC.

**Deploy from GitHub (no terminal).** Cloudflare dashboard > Workers & Pages > Create application > Import a
repository > pick this repo. Project name `chamotion-lingo` (must match `name` in `wrangler.toml`), Build command
blank, Deploy command `npx wrangler deploy`, Root directory blank (the repo root). Every push to `main` redeploys.
Optional build watch paths: `apps/connector/*`, `packages/catalog/*`, `packages/coach/*`, `wrangler.toml`, `package-lock.json`.

**Or deploy by hand.**
1. Make a free account at https://dash.cloudflare.com/sign-up.
2. From the repo folder on your computer: `npm install`, then `npx wrangler login`
   (opens the browser to approve), then `npm run deploy -w @motion-lingo/connector`. It prints the address,
   like `https://chamotion-lingo.<your-name>.workers.dev`.
3. In claude.ai: Customize > Connectors > + Add > Add custom connector. Name it Chamotion Lingo, paste the
   address with `/mcp` on the end, choose "No sign in", then Add.

Custom connectors work on every Claude plan, including Free (Free allows one custom connector).
Source: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp

Speed: the Free plan allows 10 ms of CPU per request. All patterns are compiled at start-up (`warm()`), so a
coach call takes about 3 to 7 ms. The first call on a fresh Worker instance can take longer while the regex
engine finishes compiling; Cloudflare allows occasional overruns.

Any other Node host also works: `npm run start:http -w @motion-lingo/connector` serves `POST /mcp` on `PORT`.

## Tests

`npm test` runs the tools through a real MCP client, both in memory and over HTTP.
