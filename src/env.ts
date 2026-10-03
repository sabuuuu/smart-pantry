import { z } from "zod";

const schema = z.object({
	DATABASE_URL: z.url(),
	DIRECT_URL: z.url(),
	SUPABASE_URL: z.url(),
	SUPABASE_ANON_KEY: z.string().min(1),
	SITE_URL: z.url().optional(),
	OPENROUTER_API_KEY: z.string().min(1).optional(),
	OPENROUTER_MODEL: z.string().min(1).default("anthropic/claude-opus-5"),
	CRON_SECRET: z.string().min(1).optional(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

export function getEnv(): Env {
	cached ??= schema.parse(process.env);
	return cached;
}
