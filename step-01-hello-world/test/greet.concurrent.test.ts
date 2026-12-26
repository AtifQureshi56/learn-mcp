import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

async function callTool(name: string, args: Record<string, unknown>, id: number) {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: { name, arguments: args },
		}),
	});
	expect(response.status).toBe(200);
	const text = await response.text();
	// The reply is plain JSON or one server-sent event, depending on the client's Accept header.
	const json = text.startsWith("{") ? text : text.split("\n").find((l) => l.startsWith("data:"))!.slice(5);
	return JSON.parse(json);
}

it("answers 20 concurrent greet calls, each with its own name", async () => {
	const names = Array.from({ length: 20 }, (_, i) => `Person${i}`);
	const replies = await Promise.all(names.map((name, i) => callTool("greet", { name }, i + 1)));

	replies.forEach((reply, i) => {
		expect(reply.id).toBe(i + 1);
		expect(reply.result.structuredContent.greeting).toContain(names[i]);
		// No other caller's name may appear in this reply.
		for (const other of names.filter((n) => n !== names[i])) {
			expect(reply.result.structuredContent.greeting).not.toContain(`${other},`);
			expect(reply.result.structuredContent.greeting).not.toContain(`${other}!`);
		}
	});
});

it("returns a recoverable error for a bad timezone", async () => {
	const reply = await callTool("get_time", { timezone: "Mars/Olympus" }, 1);
	expect(reply.result.isError).toBe(true);
	expect(reply.result.content[0].text).toContain("not a valid IANA timezone");
});

it("returns the time for a valid timezone", async () => {
	const reply = await callTool("get_time", { timezone: "Asia/Karachi" }, 1);
	expect(reply.result.isError).toBeFalsy();
	expect(reply.result.structuredContent.timezone).toBe("Asia/Karachi");
});
