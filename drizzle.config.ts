import { defineConfig } from "drizzle-kit";

export default defineConfig({
	schema: "./src/db/schema/index.ts",
	out: "./src/db/migrations",
	dialect: "postgresql",
	dbCredentials: { url: process.env.DIRECT_URL ?? "" },
	casing: "snake_case",
	verbose: true,
	strict: true,
});
