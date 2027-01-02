# Step 01 Notes: Hello World MCP Server

**Live `/mcp` URL:** https://learn-mcp-step-01.atifqureshi56.workers.dev/mcp

## What was done in Step 01, in simple words (for revision)

**The big idea.** An MCP server is like a small shop that an AI app (Claude or ChatGPT) can visit over the internet. The shop has a menu of "tools", and the AI picks a tool, sends a request and reads the answer. In this step we built the smallest possible shop, put it on the internet, and made sure it works.

**1. Planning first.** Before writing any code, we agreed on a plan: a server on Cloudflare Workers (Cloudflare runs our code on their computers, so we don't need to own a server), with two tools and no login yet. We also checked the exact package versions, so the parts fit together (`agents` 0.36.0 needs `@modelcontextprotocol/server` 2.4.0).

**2. Making the project.** We used Cloudflare's tool `cf init` to make a starter project, then copied it into `step-01-hello-world/`. Then we installed what we need: `agents` (gives us `createMcpHandler`), `@modelcontextprotocol/server` (the MCP toolkit), `zod` (checks that inputs are valid) and `@types/node`. We named the Worker `learn-mcp-step-01` so it doesn't clash with later steps.

**3. Writing the two tools** (in `src/tools.ts`):
- `greet` takes a `name` and says hello.
- `get_time` takes an optional timezone (like `Asia/Karachi`) and tells the time. If the timezone is wrong, it returns a clear, helpful error instead of crashing.
- Both are marked read-only, because they only read and never change anything. Their names and descriptions are written clearly, because the AI reads them to decide which tool to use.

**4. The entry point** (`src/index.ts`). Any request to `/mcp` goes to the MCP handler. The most important rule: the handler is made once, but a brand-new `McpServer` is built for every request. That way, one visitor's data can never leak into another visitor's request. Later steps have many companies using the same server, so this habit protects them.

**5. Testing.** Three automated tests run in a copy of the real Cloudflare environment. One sends 20 requests at the same time with 20 different names and checks that each person gets their own greeting back. The other two test `get_time` (a good timezone and a bad one). We also ran the server on our own computer with `cf dev` and called both tools by hand. All of it passed.

**6. Putting it online.** We signed in to Cloudflare with `npx cf auth login` (you approved it in the browser). The first `cf deploy` was stopped because a `workers.dev` subdomain was needed, and you picked `atifqureshi56`. The second `cf deploy` worked. The server lives at the URL at the top of this file. From this computer the online test got a TLS error. That is probably the new subdomain's security certificate still being prepared, so open the main URL in your browser to check it again later.

**What is still left (your part):**
- Check that the live URL works.
- Add the server to Claude (Customize → Connectors) and ChatGPT, and ask each to greet someone.
- Save the screenshots as `claude.png` and `chatgpt.png`.
- Fill in the reflection, then commit, tag `step-01-done` and push in GitHub Desktop.

**Words to remember.**
- **Remote MCP server:** a server reached by a web address, so any AI app can use it.
- **Tool:** one action the AI can ask for.
- **Stateless:** the server remembers nothing between requests.
- **Zod:** a library that checks inputs are the right shape.
- **Worker:** your code running on Cloudflare.
- **Deploy:** upload the code so it is live on the internet.

## What this is

A remote MCP server on Cloudflare Workers with two read-only tools: `greet` (needs a `name`) and `get_time` (optional IANA `timezone`, default UTC). It uses Cloudflare's stateless `createMcpHandler` with MCP SDK v2 (`@modelcontextprotocol/server` 2.4.0, the version `agents` 0.36.0 lists as its peer dependency).

## Files

- `cloudflare.config.ts`: Worker name `learn-mcp-step-01`, compatibility date 2026-12-12, no `nodejs_compat`.
- `src/index.ts`: creates the handler once at module level. Its factory builds a new `McpServer` on every request.
- `src/tools.ts`: the two tools, Zod 4 input and output schemas, read-only annotations, a recoverable error for a bad timezone.
- `test/greet.concurrent.test.ts`: 20 concurrent `greet` calls each get their own name, plus `get_time` tests.

## Run, test, deploy

```text
npm install
npm run typecheck     # cf workers types && type-check
npm test              # Vitest in the Workers runtime
npm run dev           # cf dev, serves http://localhost:5173/mcp
npm run deploy        # cf deploy (after signing in with: npx cf auth login)
```

Inspect locally with the MCP Inspector pointed at `http://localhost:5173/mcp` (Streamable HTTP).

## Why the McpServer is built per request

A `McpServer` that lives at module level is shared by every request a Worker isolate handles, and one isolate handles many callers at once. Anything a tool keeps on it (a caller's name, a token, a half-built response) could be read by the next caller, and two overlapping requests could overwrite each other. Building it inside the factory means each request starts clean. That matters even more from Step 04, when requests carry a signed-in user and company.

## Still to do (by me)

- [x] Cloudflare account, sign-in and deploy done
- [ ] Add the server in Claude (Customize → Connectors) and ChatGPT, then save `claude.png` and `chatgpt.png` here
- [ ] Reflection below, then commit, tag `step-01-done` and push in GitHub Desktop

## Reflection

- What I learned: By using an MCP server, we can use any application with the help of AI and get better results.
- What was hard and how I got past it: I was confused about the link which Cloudflare gave me and how to add it in my Claude. I asked Claude how to do it, then got my answer and did it.
- What I will learn next on my own: I want to connect my business applications for my personal use, and then I will set it up at the enterprise level.
