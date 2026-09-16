import type { MemberRole } from "~/db/schema";

/**
 * Proof that the current user is a member of `householdId`.
 *
 * There is no RLS (D4). This type is the only thing standing between two
 * households' data, so it is deliberately impossible to construct by hand:
 * `requireHousehold()` is the sole constructor, and it verifies membership
 * against the database on every call. Query functions take a `Ctx` and never a
 * bare `householdId: string`, so forgetting the check is a compile error rather
 * than a leak.
 */
export type Ctx = {
	readonly userId: string;
	readonly householdId: string;
	readonly role: MemberRole;
};

/** Roles that may invite, rename, or remove members. */
const ADMIN_ROLES: readonly MemberRole[] = ["owner", "admin"];

export function isAdmin(ctx: Ctx): boolean {
	return ADMIN_ROLES.includes(ctx.role);
}
