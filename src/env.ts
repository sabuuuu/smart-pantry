import { z } from "zod";

const schema = z.object({
	DATABASE_URL: z.url(),
	DIRECT_URL: z.url(),
	SUPABASE_URL: z.url(),
	SUPABASE_ANON_KEY: z.string().min(1),
	/**
	 * The public origin this deployment answers on, e.g.
	 * `https://smart-pantry-sigma.vercel.app`. Optional: falls back to the
	 * request's forwarded origin.
	 */
	SITE_URL: z.url().optional(),

	/**
	 * OpenRouter credentials for the recipe-import LLM fallback (Phase 5).
	 *
	 * Optional on purpose: JSON-LD `schema.org/Recipe` handles most sites and must
	 * keep working with no key configured. The LLM only runs when a page has no
	 * structured data, so an absent key degrades the feature rather than breaking
	 * the app.
	 */
	OPENROUTER_API_KEY: z.string().min(1).optional(),
	OPENROUTER_MODEL: z.string().min(1).default("anthropic/claude-opus-5"),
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
