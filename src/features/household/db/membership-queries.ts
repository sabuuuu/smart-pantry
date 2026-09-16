import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { householdMembers, households, type MemberRole } from "~/db/schema";
import type { Ctx } from "../types";

/**
 * The membership lookup `requireHousehold()` is built on. This is one of the few
 * functions that may take a raw `userId` + `householdId`: it runs *before* a Ctx
 * exists, and its whole job is to decide whether one may be issued.
 */
export function findMembership(
	userId: string,
	householdId: string,
	exec: Executor = getDb(),
) {
	return exec.query.householdMembers.findFirst({
		where: and(
			eq(householdMembers.userId, userId),
			eq(householdMembers.householdId, householdId),
		),
	});
}

/** "My households" — scoped by user, not by household, so it takes a userId. */
export function findHouseholdsForUser(
	userId: string,
	exec: Executor = getDb(),
) {
	return exec
		.select({
			id: households.id,
			name: households.name,
			role: householdMembers.role,
			joinedAt: householdMembers.joinedAt,
		})
		.from(householdMembers)
		.innerJoin(households, eq(households.id, householdMembers.householdId))
		.where(eq(householdMembers.userId, userId))
		.orderBy(households.name);
}

export function insertMembership(
	values: { householdId: string; userId: string; role: MemberRole },
	exec: Executor = getDb(),
) {
	return exec
		.insert(householdMembers)
		.values(values)
		.onConflictDoNothing()
		.returning();
}

export function findMembers(ctx: Ctx, exec: Executor = getDb()) {
	return exec
		.select({
			userId: householdMembers.userId,
			role: householdMembers.role,
			joinedAt: householdMembers.joinedAt,
		})
		.from(householdMembers)
		.where(eq(householdMembers.householdId, ctx.householdId))
		.orderBy(householdMembers.joinedAt);
}
