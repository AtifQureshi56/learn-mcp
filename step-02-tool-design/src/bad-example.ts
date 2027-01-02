import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { createNote, deleteNote, getNote, listNotes } from "./notes-store.ts";

// A BAD design, on purpose. index.ts never imports this file, so it is never
// deployed. TOOL-DESIGN.md compares it with the good tools in tools.ts.
export function registerBadTool(server: McpServer, kv: KVNamespace): void {
	server.registerTool(
		// Vague name, no description, and no annotations.
		"manage",
		{
			// Loose schema: any text is accepted, and nothing says what the fields mean.
			inputSchema: z.object({ action: z.string(), data: z.string().optional() }),
		},
		async ({ action, data = "" }) => {
			// Reading and deleting share one tool, so the host can't treat them differently.
			if (action === "list") return text(JSON.stringify(await listNotes(kv, 50)));
			if (action === "get") return text(JSON.stringify(await getNote(kv, data)));
			if (action === "create") {
				return text(
					JSON.stringify(await createNote(kv, { title: data, body: data, category: "other" })),
				);
			}
			if (action === "delete") {
				await deleteNote(kv, data);
				return text("ok");
			}
			// Not marked as an error, and gives the model no next step.
			return text("ERR_400");
		},
	);
}

function text(value: string) {
	return { content: [{ type: "text" as const, text: value }] };
}
