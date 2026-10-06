import { eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import {
	householdNotificationPreferences,
	type InsertHouseholdNotificationPreferences,
} from "~/db/schema";
import type { Ctx } from "../types";

/**
 * Scoped lookup for the current household's notification preferences.
 */
export function findNotificationPreferences(
	ctx: Ctx,
	exec: Executor = getDb(),
) {
	return exec.query.householdNotificationPreferences.findFirst({
		where: eq(householdNotificationPreferences.householdId, ctx.householdId),
	});
}

/**
 * Background / cron lookup without a user session.
 */
export function findNotificationPreferencesByHouseholdId(
	householdId: string,
	exec: Executor = getDb(),
) {
	return exec.query.householdNotificationPreferences.findFirst({
		where: eq(householdNotificationPreferences.householdId, householdId),
	});
}

/**
 * Inserts or updates notification preferences for a household.
 */
export async function upsertNotificationPreferences(
	ctx: Ctx,
	values: Omit<
		Partial<InsertHouseholdNotificationPreferences>,
		"householdId" | "updatedAt"
	>,
	exec: Executor = getDb(),
) {
	const [updated] = await exec
		.insert(householdNotificationPreferences)
		.values({
			...values,
			householdId: ctx.householdId,
			updatedAt: new Date(),
		})
		.onConflictDoUpdate({
			target: householdNotificationPreferences.householdId,
			set: {
				...values,
				updatedAt: new Date(),
			},
		})
		.returning();

	return updated;
}
