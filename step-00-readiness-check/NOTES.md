# Step 00 Notes: Readiness Check

## Tool versions (checked 12 December 2026)

| Tool | Version | Meets the step? |
| --- | --- | --- |
| Node.js | v26.15.0 | Yes (needs 24.22.1 or later) |
| npm | 11.13.0 | Yes |
| Git | 2.47.0.windows.1 | Yes |
| `cf` (Cloudflare CLI) | 1.1.0 (`npx cf@latest`) | Yes. Each step pins its own copy in `package.json` |

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Partly. Fork and clone done. Commit, tag `step-00-done` and push still to do in GitHub Desktop | TODO |
| 2. The terminal | Yes. Ran `node`, `npm`, `git` and `npx cf` version checks. TODO: environment-variable test | TODO |
| 3. Reading TypeScript | TODO (answer the three `checkStock` questions) | TODO |
| 4. HTTP, JSON and APIs | Yes. `curl.exe -i` on the GitHub API gave 200, `application/json`, `default_branch` = `main` | TODO |
| 5. SQL basics | TODO (predict the query result) | TODO |
| 6. Keeping secrets safe | Partly. `.gitignore` ignores `.dev.vars` and `.dev.vars.*` (keeps `.dev.vars.example`). TODO: answer the other two questions | TODO |
| 7. Working with Claude in a Claude project | TODO. Claude project, skills and "never commit or push" instructions not set up yet | TODO |

## Still to set up

- Claude project with the local `learn-mcp` folder, my fork and the "never commit or push" instruction
- Bootcamp skills added to my Claude account
- Cloudflare account (before Step 01), Neon account (before Step 05), ChatGPT account that can add a custom MCP server

## Reflection

- What I learned: TODO
- What was hard and how I got past it: TODO
- What I will learn next on my own: TODO
