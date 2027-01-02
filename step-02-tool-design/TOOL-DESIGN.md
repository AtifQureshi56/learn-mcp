# A bad tool and a good tool

The bad tool is `manage` in [src/bad-example.ts](src/bad-example.ts). It is never deployed. The good tools are in [src/tools.ts](src/tools.ts).

The model never sees our code. It sees only each tool's name, description, schema and hints.

|                  | Bad: `manage`                                 | Good: `list_notes`, `get_note`, `create_note`, `delete_note`           |
| ---------------- | --------------------------------------------- | ---------------------------------------------------------------------- |
| **Name**         | "manage" could mean anything                  | Says the action and the thing, in words users say                      |
| **Description**  | None, so the model must guess                 | Says what it does, when to use it, and which other tool to use instead |
| **Input**        | `action` and `data` accept any text           | Required fields, length limits, and a fixed list of categories         |
| **Safety hints** | None, and reading and deleting share one tool | Reading is marked read-only, deleting is marked destructive            |
| **Result**       | JSON inside text, or just "ok"                | A short summary, plus structured data with the note's ID               |
| **Error**        | `ERR_400`                                     | Says what went wrong and what to do next                               |

## Example

A user says: "Write down that Ali at Karachi Foods wants a price list on Friday."

- **Bad:** nothing in `manage` mentions notes, so the model may not pick it. If it does, it may send `action: "add"`, which the code doesn't know, and `ERR_400` doesn't tell it to use `create`.
- **Good:** `create_note` matches "write down" in its description. The schema asks for a title and a body, so the model knows what to send.

These are reasons from the design. The five test prompts in Claude and ChatGPT check the good tools in practice.
