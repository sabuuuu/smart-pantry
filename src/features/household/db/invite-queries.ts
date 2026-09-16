import { and, eq, isNull } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { householdInvites, type MemberRole } from "~/db/schema";
import type { Ctx } from "../types";

export function insertInvite(
	ctx: Ctx,
	values: {
		code: string;
		email: string | null;
		role: MemberRole;
		expiresAt: Date;
	},
	exec: Executor = getDb(),
) {
	return exec
		.insert(householdInvites)
		.values({ ...values, householdId: ctx.householdId, createdBy: ctx.userId })
		.returning();
}

export function findInvitesForHousehold(ctx: Ctx, exec: Executor = getDb()) {
	return exec
		.select()
		.from(householdInvites)
		.where(eq(householdInvites.householdId, ctx.householdId))
		.orderBy(householdInvites.createdAt);
}

/**
 * Looked up by code alone, with no Ctx — by design. Accepting an invite is how
 * an outsider becomes a member, so no membership can be proven beforehand. The
 * code is the capability; `acceptInvite` is responsible for every other check.
 */
export function findInviteByCode(code: string, exec: Executor = getDb()) {
	return exec.query.householdInvites.findFirst({
		where: eq(householdInvites.code, code),
	});
}

/**
 * Single-use enforcement lives in the WHERE clause, not in a prior read: two
 * concurrent accepts race to the same row and exactly one updates it.
 */
export function markInviteAccepted(
	code: string,
	userId: string,
	exec: Executor = getDb(),
) {
	return exec
		.update(householdInvites)
		.set({ acceptedBy: userId, acceptedAt: new Date() })
		.where(
			and(eq(householdInvites.code, code), isNull(householdInvites.acceptedBy)),
		)
		.returning();
}

export function deleteInvite(ctx: Ctx, code: string, exec: Executor = getDb()) {
	return exec
		.delete(householdInvites)
		.where(
			and(
				eq(householdInvites.householdId, ctx.householdId),
				eq(householdInvites.code, code),
			),
		)
		.returning();
}
