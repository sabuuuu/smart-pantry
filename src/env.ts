import { z } from "zod";

const schema = z.object({
	DATABASE_URL: z.url(),
	DIRECT_URL: z.url(),
	SUPABASE_URL: z.url(),
	SUPABASE_ANON_KEY: z.string().min(1),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/**
 * Parsed lazily, not at import time: a test that never touches the network
 * should not have to satisfy production's environment to import a module.
 */
export function getEnv(): Env {
	cached ??= schema.parse(process.env);
	return cached;
}
