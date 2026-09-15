import { z } from "zod";

const schema = z.object({
	DATABASE_URL: z.string().url(),
	DIRECT_URL: z.string().url(),
	SUPABASE_URL: z.string().url(),
	SUPABASE_ANON_KEY: z.string().min(1),
});

export const env = schema.parse(process.env);
