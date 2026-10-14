import { eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { householdMembers, households } from "~/db/schema";
import type { Ctx } from "../types";

export function findHouseholdById(ctx: Ctx, exec: Executor = getDb()) {
	return exec.query.households.findFirst({
		where: eq(households.id, ctx.householdId),
	});
}

export function insertHousehold(
	values: { name: string; createdBy: string },
	exec: Executor = getDb(),
) {
	return exec.insert(households).values(values).returning();
}

/**
 * Every household that still has a member, with one member to act as.
 *
 * Not `households.createdBy`: the creator can leave, and acting as someone who
 * is no longer a member fails the tenancy check for the whole household. Owner
 * first (`member_role` sorts in declaration order), then longest-standing.
 */
export function findHouseholdsWithMember(exec: Executor = getDb()) {
	return exec
		.selectDistinctOn([households.id], {
			id: households.id,
			name: households.name,
			memberId: householdMembers.userId,
		})
		.from(households)
		.innerJoin(
			householdMembers,
			eq(householdMembers.householdId, households.id),
		)
		.orderBy(households.id, householdMembers.role, householdMembers.joinedAt);
}
