import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		// Deploys beside the other steps as its own Worker: https://learn-mcp-step-01.<account>.workers.dev
		name: "learn-mcp-step-01",
		// Today in UTC when this step was created. No nodejs_compat flag: Node.js
		// compatibility is on by default for dates from 2026-08-04.
		compatibilityDate: "2026-12-12",
		entrypoint,
	},
});
