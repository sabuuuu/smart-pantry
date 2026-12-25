import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import {
	householdMembers,
	households,
	type MemberRole,
	profiles,
} from "~/db/schema";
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

export function findMembersWithProfile(ctx: Ctx, exec: Executor = getDb()) {
	return exec
		.select({
			userId: householdMembers.userId,
			displayName: profiles.displayName,
			role: householdMembers.role,
			joinedAt: householdMembers.joinedAt,
		})
		.from(householdMembers)
		.innerJoin(profiles, eq(profiles.id, householdMembers.userId))
		.where(eq(householdMembers.householdId, ctx.householdId))
		.orderBy(householdMembers.joinedAt);
}

export async function updateMemberRole(
	ctx: Ctx,
	targetUserId: string,
	role: MemberRole,
	exec: Executor = getDb(),
) {
	const [updated] = await exec
		.update(householdMembers)
		.set({ role })
		.where(
			and(
				eq(householdMembers.householdId, ctx.householdId),
				eq(householdMembers.userId, targetUserId),
			),
		)
		.returning();
	return updated ?? null;
}

export async function deleteMembership(
	ctx: Ctx,
	targetUserId: string,
	exec: Executor = getDb(),
): Promise<boolean> {
	const deleted = await exec
		.delete(householdMembers)
		.where(
			and(
				eq(householdMembers.householdId, ctx.householdId),
				eq(householdMembers.userId, targetUserId),
			),
		)
		.returning({ userId: householdMembers.userId });
	return deleted.length > 0;
}
