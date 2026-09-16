import { UnauthorizedError } from "~/shared/lib/errors";
import { getSupabaseServerClient } from "./supabase-server";

export type AuthUser = {
	id: string;
	email: string | null;
	displayName: string | null;
};

/**
 * `getUser()` and not `getSession()`: the session is read from a cookie the
 * client could have written, while `getUser()` revalidates the token against
 * the auth server. Tenancy hangs off this id (D4), so it must not be forgeable.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
	const { data, error } = await getSupabaseServerClient().auth.getUser();
	if (error || !data.user) return null;

	const metadata = data.user.user_metadata;
	const name = metadata.full_name ?? metadata.name;

	return {
		id: data.user.id,
		email: data.user.email ?? null,
		displayName: typeof name === "string" ? name : null,
	};
}

export async function requireUser(): Promise<AuthUser> {
	const user = await getCurrentUser();
	if (!user) throw new UnauthorizedError();
	return user;
}
