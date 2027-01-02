import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		// Deploys beside the other steps as its own Worker: https://learn-mcp-step-02.<account>.workers.dev
		name: "learn-mcp-step-02",
		// The newest date the installed local runtime supports (this step was created on
		// 2027-01-02, which it refuses). No nodejs_compat flag: Node.js
		// compatibility is on by default for dates from 2026-08-04.
		compatibilityDate: "2026-12-22",
		entrypoint,
		env: {
			// The KV namespace "learn-mcp-step-02-notes". The ID is not a secret: it only
			// works together with a sign-in to the Cloudflare account that owns it.
			NOTES: bindings.kv({ id: "ff0c7be3ed904795a91c08f41317c0ef" }),
		},
	},
});
