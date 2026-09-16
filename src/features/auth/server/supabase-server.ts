import { createServerClient } from "@supabase/ssr";
import {
	deleteCookie,
	getCookies,
	setCookie,
} from "@tanstack/react-start/server";
import { getEnv } from "~/env";

/**
 * Supabase is used for **auth only** (D3). Nothing in this codebase may call
 * `.from()`, `.rpc()` or the storage API on this client — all data access goes
 * through Drizzle. The client exists to validate sessions and run the magic-link
 * and OAuth flows, both of which need cookie access on the server.
 */
export function getSupabaseServerClient() {
	const env = getEnv();
	return createServerClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
		cookies: {
			getAll() {
				return Object.entries(getCookies()).map(([name, value]) => ({
					name,
					value: value ?? "",
				}));
			},
			setAll(cookies) {
				for (const { name, value, options } of cookies) {
					if (value === "") {
						deleteCookie(name, options);
						continue;
					}
					setCookie(name, value, options);
				}
			},
		},
	});
}
