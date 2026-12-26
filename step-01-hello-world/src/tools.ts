import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Both tools only read or compute, so they are read-only and safe to repeat.
const readOnly = {
	readOnlyHint: true,
	destructiveHint: false,
	idempotentHint: true,
	openWorldHint: false,
} as const;

const GreetInput = z.object({
	name: z.string().trim().min(1).max(100).describe("The name of the person to greet, for example 'Amina'."),
});

const GetTimeInput = z.object({
	timezone: z
		.string()
		.max(64)
		.optional()
		.describe("An IANA timezone such as 'Asia/Karachi' or 'America/New_York'. Defaults to UTC."),
});

export function greet(name: string): string {
	return `Hello, ${name}! Welcome to Stockroom.`;
}

// Returns undefined when the timezone isn't a real IANA name, so the tool can
// answer with a clear, recoverable error instead of throwing.
export function timeIn(timezone: string, now: Date = new Date()): string | undefined {
	try {
		return new Intl.DateTimeFormat("en-GB", {
			timeZone: timezone,
			dateStyle: "full",
			timeStyle: "long",
		}).format(now);
	} catch {
		return undefined;
	}
}

// Called for every request, on a brand-new McpServer. Nothing here may be kept
// between requests (book lesson 17.4).
export function registerTools(server: McpServer): void {
	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			description:
				"Return a friendly greeting for one person. Use it when the user asks to say hello to someone by name.",
			inputSchema: GreetInput,
			outputSchema: z.object({ greeting: z.string() }),
			annotations: readOnly,
		},
		async ({ name }) => {
			const greeting = greet(name);
			return {
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting },
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Return the current date and time in one timezone. Use it when the user asks what time or date it is. If no timezone is given, UTC is used.",
			inputSchema: GetTimeInput,
			outputSchema: z.object({ timezone: z.string(), time: z.string() }),
			annotations: readOnly,
		},
		async ({ timezone }) => {
			const zone = timezone ?? "UTC";
			const time = timeIn(zone);
			if (time === undefined) {
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `"${zone}" is not a valid IANA timezone. Try a name like "Asia/Karachi" or "Europe/London".`,
						},
					],
				};
			}
			return {
				content: [{ type: "text", text: `It is ${time} in ${zone}.` }],
				structuredContent: { timezone: zone, time },
			};
		},
	);
}
