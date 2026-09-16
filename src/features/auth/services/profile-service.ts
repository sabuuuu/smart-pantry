import type { Executor } from "~/db/client";
import { DEFAULT_LOCALE, isLocale, type Locale } from "~/shared/i18n";
import { findProfile, upsertProfile } from "../db/profile-queries";
import type { AuthUser } from "../server/require-user";

export type ProfileContext = { userId: string; locale: Locale };

/**
 * Mirrors `auth.users` into `profiles` on the first authenticated request —
 * there is no database trigger (D3). Idempotent, so it is safe to call on every
 * request rather than tracking whether it has run.
 */
export async function ensureProfile(
	user: AuthUser,
	exec?: Executor,
): Promise<ProfileContext> {
	const existing = await findProfile(user.id, exec);
	if (existing) {
		return {
			userId: existing.id,
			locale: isLocale(existing.locale) ? existing.locale : DEFAULT_LOCALE,
		};
	}

	await upsertProfile(
		{
			id: user.id,
			displayName: user.displayName,
			locale: DEFAULT_LOCALE,
		},
		exec,
	);
	return { userId: user.id, locale: DEFAULT_LOCALE };
}
