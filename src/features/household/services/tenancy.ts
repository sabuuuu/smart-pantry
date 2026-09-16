import type { Executor } from "~/db/client";
import { ForbiddenError } from "~/shared/lib/errors";
import { findMembership } from "../db/membership-queries";
import type { Ctx } from "../types";

/**
 * The only way to obtain a `Ctx`. Verifies membership against the database on
 * every call — the client's claim about which household it is looking at is
 * never trusted, because there is no RLS behind this (D4).
 *
 * Split from `requireHousehold()` so the guard can be tested adversarially
 * without a session: the check lives here, the session lookup lives in the
 * server function.
 */
export async function requireMembership(
	userId: string,
	householdId: string,
	exec?: Executor,
): Promise<Ctx> {
	const membership = await findMembership(userId, householdId, exec);
	if (!membership) {
		// Deliberately identical to the "no such household" case: distinguishing
		// them tells an attacker which household ids exist.
		throw new ForbiddenError(
			`User ${userId} is not a member of household ${householdId}`,
		);
	}
	return {
		userId,
		householdId,
		role: membership.role,
	};
}
