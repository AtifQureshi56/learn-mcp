import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

// The tests use a simulated KV on this computer, never the real namespace.
async function rpc(method: string, params: Record<string, unknown>, id = 1) {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
		},
		body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
	});
	expect(response.status).toBe(200);
	const text = await response.text();
	// The reply is plain JSON or one server-sent event, depending on the client's Accept header.
	const json = text.startsWith("{")
		? text
		: text
				.split("\n")
				.find((l) => l.startsWith("data:"))!
				.slice(5);
	return JSON.parse(json);
}

const callTool = (name: string, args: Record<string, unknown>, id?: number) =>
	rpc("tools/call", { name, arguments: args }, id);

const MISSING_ID = "1234567890123-abcdef01";

it("offers four tools with the right safety hints", async () => {
	const { result } = await rpc("tools/list", {});
	const hints = Object.fromEntries(
		result.tools.map((t: { name: string; annotations: Record<string, boolean> }) => [
			t.name,
			[t.annotations.readOnlyHint, t.annotations.destructiveHint],
		]),
	);
	expect(hints).toEqual({
		list_notes: [true, false],
		get_note: [true, false],
		create_note: [false, false],
		delete_note: [false, true],
	});
});

it("creates, reads, lists and deletes a note", async () => {
	const input = {
		title: "Karachi Foods",
		body: "Ali wants a price list on Friday",
		category: "call",
	};
	const created = (await callTool("create_note", input)).result.structuredContent;
	expect(created).toMatchObject(input);

	const read = (await callTool("get_note", { id: created.id })).result;
	expect(read.structuredContent).toEqual(created);
	expect(read.content[0].text).toContain(input.body);

	const listed = (await callTool("list_notes", {})).result.structuredContent.notes;
	const summary = listed.find((n: { id: string }) => n.id === created.id);
	expect(summary.title).toBe(input.title);
	expect(summary).not.toHaveProperty("body");

	expect((await callTool("delete_note", { id: created.id })).result.structuredContent.deleted).toBe(
		true,
	);
	expect((await callTool("get_note", { id: created.id })).result.isError).toBe(true);
});

it("lists the newest notes first, one page at a time", async () => {
	for (const title of ["first", "second", "third"]) {
		await callTool("create_note", { title, body: "text" });
		await new Promise((resolve) => setTimeout(resolve, 5));
	}
	const page1 = (await callTool("list_notes", { limit: 2 })).result.structuredContent;
	expect(page1.notes.map((n: { title: string }) => n.title)).toEqual(["third", "second"]);
	const page2 = (await callTool("list_notes", { limit: 2, cursor: page1.nextCursor })).result
		.structuredContent;
	expect(page2.notes[0].title).toBe("first");
});

it("keeps 20 concurrent create_note calls apart", async () => {
	const titles = Array.from({ length: 20 }, (_, i) => `Customer ${i}`);
	const replies = await Promise.all(
		titles.map((title, i) => callTool("create_note", { title, body: `Text for ${title}` }, i + 1)),
	);
	replies.forEach((reply, i) => {
		expect(reply.id).toBe(i + 1);
		expect(reply.result.structuredContent.title).toBe(titles[i]);
	});
	expect(new Set(replies.map((r) => r.result.structuredContent.id)).size).toBe(20);
});

it.each(["get_note", "delete_note"])(
	"%s explains what to do when the note doesn't exist",
	async (tool) => {
		const { result } = await callTool(tool, { id: MISSING_ID });
		expect(result.isError).toBe(true);
		expect(result.content[0].text).toContain("list_notes");
	},
);

it.each([
	["get_note", { id: "karachi" }, "list_notes"],
	["create_note", { title: "", body: "text" }, "title"],
	["create_note", { title: "No body" }, "body"],
	["create_note", { title: "T", body: "B", category: "email" }, "category"],
	["list_notes", { limit: 500 }, "limit"],
])("%s refuses bad input %j with a useful message", async (tool, args, hint) => {
	const { result } = await callTool(tool, args);
	expect(result.isError).toBe(true);
	expect(result.content[0].text).toContain(hint);
	console.log(result.content[0].text);
});
