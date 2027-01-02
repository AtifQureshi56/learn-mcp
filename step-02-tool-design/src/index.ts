import { env } from "cloudflare:workers";
import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { registerTools } from "./tools.ts";

// The handler is created once, at module level. The factory below runs on every
// request and builds a NEW McpServer, so nothing about one request (its caller,
// its arguments) can leak into another. Never keep request data in module scope.
// env.NOTES is safe to use here: it is a connection to the store, not data.
const mcp = createMcpHandler(() => {
	const server = new McpServer({ name: "learn-mcp-step-02", version: "1.0.0" });
	registerTools(server, env.NOTES);
	return server;
});

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const { pathname } = new URL(request.url);
		if (pathname === "/mcp") {
			return mcp(request, env, ctx);
		}
		return new Response("learn-mcp step 02. The MCP endpoint is /mcp.", { status: 404 });
	},
} satisfies ExportedHandler<Env>;
