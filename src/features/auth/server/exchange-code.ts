import { createServerFn } from "@tanstack/react-start";
import { getSupabaseServerClient } from "./supabase-server";

/**
 * Exchanges the PKCE code from a magic link or OAuth redirect for a session.
 * Lives outside the route file so the route never imports the server-only
 * Supabase client into the client bundle.
 */
export const exchangeCode = createServerFn({ method: "GET" })
	.validator((data: unknown) => {
		const code = (data as { code?: unknown })?.code;
		return { code: typeof code === "string" ? code : null };
	})
	.handler(async ({ data }) => {
		if (!data.code) return { ok: false as const };

		const { error } =
			await getSupabaseServerClient().auth.exchangeCodeForSession(data.code);
		if (error) {
			console.error("Auth callback exchange failed:", error.message);
			return { ok: false as const };
		}
		return { ok: true as const };
	});
