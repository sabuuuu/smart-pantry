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
		include: ["src/**/*.test.{ts,tsx}"],
		// One shared database when TEST_DATABASE_URL is set — files must not race.
		fileParallelism: false,
	},
});
