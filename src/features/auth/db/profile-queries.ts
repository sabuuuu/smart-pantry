import { eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { profiles } from "~/db/schema";

export function findProfile(userId: string, exec: Executor = getDb()) {
	return exec.query.profiles.findFirst({ where: eq(profiles.id, userId) });
}

/**
 * Mirrors `auth.users` on first authenticated request — there is no database
 * trigger (D3). Idempotent: concurrent first requests must not collide.
 */
export function upsertProfile(
	values: { id: string; displayName: string | null; locale: string },
	exec: Executor = getDb(),
) {
	return exec
		.insert(profiles)
		.values(values)
		.onConflictDoNothing({ target: profiles.id })
		.returning();
}

export function updateDefaultHousehold(
	userId: string,
	householdId: string | null,
	exec: Executor = getDb(),
) {
	return exec
		.update(profiles)
		.set({ defaultHouseholdId: householdId, updatedAt: new Date() })
		.where(eq(profiles.id, userId))
		.returning();
}

export function updateProfileLocale(
	userId: string,
	locale: string,
	exec: Executor = getDb(),
) {
	return exec
		.update(profiles)
		.set({ locale, updatedAt: new Date() })
		.where(eq(profiles.id, userId));
}
