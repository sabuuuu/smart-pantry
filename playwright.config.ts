import { defineConfig, devices } from "@playwright/test";

// The authenticated flow needs the same Supabase config the app uses.
process.loadEnvFile?.(".env");

const PORT = 3000;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: "list",
	use: { baseURL, trace: "on-first-retry" },
	webServer: {
		command: `pnpm dev --port ${PORT}`,
		url: baseURL,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
	projects: [
		// The app is used one-handed in a shop; mobile is the primary target.
		{ name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
	],
});
