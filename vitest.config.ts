import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			"~": new URL("./src", import.meta.url).pathname,
			"@": new URL("./src", import.meta.url).pathname,
			"#": new URL("./src", import.meta.url).pathname,
		},
	},
	test: {
		environment: "node",
		// Playwright owns `e2e/`; Vitest must not try to run those specs.
		include: ["src/**/*.{test,spec}.{ts,tsx}"],
	},
});
