# Step 02 Notes: Designing Good Tools

**Live `/mcp` URL:** https://learn-mcp-step-02.atifqureshi56.workers.dev/mcp

There is no sign-in until Step 04, so anyone with this address can read, add or delete notes. Use only made-up notes.

## What was done in Step 02, in simple words (for revision)

1. **Copied Step 01.** The code was copied here and renamed `learn-mcp-step-02`, so Step 01 keeps working on its own address.
2. **Made online storage.** The notes are saved in a Workers KV namespace called `learn-mcp-step-02-notes`. Cloudflare runs many copies of the server, and a note kept in one copy's memory would be missing in the others.
3. **Built four tools** (in `src/tools.ts`): `list_notes`, `get_note`, `create_note` and `delete_note`.
4. **Made the inputs strict.** For example, a title must be 1 to 100 characters, and the category must be call, meeting, task or other.
5. **Gave two outputs.** Each tool returns a short text for people and structured data for programs.
6. **Added safety hints.** List and get are marked read-only. Delete is marked destructive, so the app can ask first. These are hints, not locks.
7. **Wrote helpful errors.** A wrong ID gets "Call list_notes to find the right ID", so the AI can fix its mistake.
8. **Compared a bad tool with a good one** in `TOOL-DESIGN.md`.
9. **Tested.** 11 automated tests pass, and every tool was called on the live server.

## Good to know

- KV can take up to a minute to show a change everywhere. A new note may be missing from the list for a short time.
- The compatibility date is 2026-12-22, the newest date the installed test engine supports.

## Files

- `cloudflare.config.ts`: the Worker's name and its `NOTES` storage
- `src/index.ts`: receives requests at `/mcp`
- `src/tools.ts`: the four tools
- `src/notes-store.ts`: saves, reads, lists and deletes notes in KV
- `src/bad-example.ts`: a bad tool, for comparison only, never deployed
- `test/notes.test.ts`: the tests

## Test prompts

| Prompt                                                                                 | Right tool                                    |
| -------------------------------------------------------------------------------------- | --------------------------------------------- |
| I just called Ali at Karachi Foods. He wants a price list on Friday. Please save that. | `create_note`                                 |
| Remember that I have to send Sana at Lahore Traders a sample box on Monday.            | `create_note`                                 |
| What notes do I have about my customers?                                               | `list_notes`                                  |
| What exactly did I write about Karachi Foods?                                          | `get_note` (it may use `list_notes` first)    |
| I sent the sample box to Lahore Traders, so remove that note.                          | `delete_note` (it may use `list_notes` first) |

## Test result in Claude

After the first two prompts, the notes list was still empty, so they had not been saved in Stockroom. Claude had the details in its own memory instead. It called `create_note` only after it offered to add the notes and got a yes. The `create_note` description now starts with the words users say ("save", "remember", "write down").

## Reflection

- What I learned: I learned how to add new tools to create, add and delete in the lists.
- What was hard and how I got past it: Nothing was hard; it was all easy.
- What I will learn next on my own: I will learn how to add different list tools, and deleting, adding and managing data from the list through MCP.
