import { UnauthorizedError } from "~/shared/lib/errors";
import { getNeonAuthServer } from "./neon-auth-server";

export type AuthUser = {
	id: string;
	email: string | null;
	displayName: string | null;
};

/**
 * Validates the current Neon Auth session (either via the HMAC-signed local
 * session cache cookie or upstream Neon Auth server). Tenancy hangs off this
 * user id (D4), so it must never trust an unsigned client cookie.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
	const { data, error } = await getNeonAuthServer().getSession();
	if (error || !data?.user) return null;

	return {
		id: data.user.id,
		email: data.user.email ?? null,
		displayName: data.user.name?.trim() || null,
	};
}

export async function requireUser(): Promise<AuthUser> {
	const user = await getCurrentUser();
	if (!user) throw new UnauthorizedError();
	return user;
}
