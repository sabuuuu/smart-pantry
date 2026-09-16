import { requireUser } from "~/features/auth/server/require-user";
import { requireMembership } from "../services/tenancy";
import type { Ctx } from "../types";

/**
 * The guard every household-scoped server function starts with. See
 * `services/tenancy.ts` for why the check is factored out of this wrapper.
 */
export async function requireHousehold(householdId: string): Promise<Ctx> {
	const user = await requireUser();
	return requireMembership(user.id, householdId);
}
