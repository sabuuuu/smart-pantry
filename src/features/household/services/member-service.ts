import type { Executor } from "~/db/client";
import type { MemberRole } from "~/db/schema";
import { ForbiddenError, NotFoundError } from "~/shared/lib/errors";
import {
	deleteMembership,
	findMembersWithProfile,
	updateMemberRole,
} from "../db/membership-queries";
import type { Ctx } from "../types";

export type HouseholdMemberSummary = {
	userId: string;
	displayName: string | null;
	role: MemberRole;
	joinedAt: string;
};

const ROLE_ORDER: Record<MemberRole, number> = {
	owner: 0,
	admin: 1,
	member: 2,
};

/** Only owners may promote/demote between `admin` and `member`. */
export function canChangeMemberRole(params: {
	actorRole: MemberRole;
	actorUserId: string;
	targetRole: MemberRole;
	targetUserId: string;
	nextRole: MemberRole;
}): boolean {
	if (params.actorRole !== "owner") return false;
	if (params.actorUserId === params.targetUserId) return false;
	if (params.targetRole === "owner") return false;
	if (params.nextRole === "owner") return false;
	return true;
}

/**
 * Owners may remove admins and members. Admins may remove members only.
 * Nobody can remove an owner or themselves from the member list.
 */
export function canRemoveMember(params: {
	actorRole: MemberRole;
	actorUserId: string;
	targetRole: MemberRole;
	targetUserId: string;
}): boolean {
	if (params.actorUserId === params.targetUserId) return false;
	if (params.targetRole === "owner") return false;
	if (params.actorRole === "owner") return true;
	if (params.actorRole === "admin") return params.targetRole === "member";
	return false;
}

export async function listHouseholdMembers(
	ctx: Ctx,
	exec?: Executor,
): Promise<HouseholdMemberSummary[]> {
	const rows = await findMembersWithProfile(ctx, exec);
	return rows
		.sort((a, b) => {
			const roleDiff = ROLE_ORDER[a.role] - ROLE_ORDER[b.role];
			if (roleDiff !== 0) return roleDiff;
			return a.joinedAt.getTime() - b.joinedAt.getTime();
		})
		.map((row) => ({
			userId: row.userId,
			displayName: row.displayName,
			role: row.role,
			joinedAt: row.joinedAt.toISOString(),
		}));
}

export async function changeMemberRole(
	ctx: Ctx,
	targetUserId: string,
	nextRole: "admin" | "member",
	exec?: Executor,
) {
	const members = await findMembersWithProfile(ctx, exec);
	const target = members.find((m) => m.userId === targetUserId);
	if (!target) {
		throw new NotFoundError(`Member ${targetUserId} not found in household`);
	}

	if (
		!canChangeMemberRole({
			actorRole: ctx.role,
			actorUserId: ctx.userId,
			targetRole: target.role,
			targetUserId,
			nextRole,
		})
	) {
		throw new ForbiddenError("Not allowed to change this member's role");
	}

	const updated = await updateMemberRole(ctx, targetUserId, nextRole, exec);
	if (!updated) {
		throw new NotFoundError(`Member ${targetUserId} not found in household`);
	}
	return updated;
}

export async function removeMember(
	ctx: Ctx,
	targetUserId: string,
	exec?: Executor,
) {
	const members = await findMembersWithProfile(ctx, exec);
	const target = members.find((m) => m.userId === targetUserId);
	if (!target) {
		throw new NotFoundError(`Member ${targetUserId} not found in household`);
	}

	if (
		!canRemoveMember({
			actorRole: ctx.role,
			actorUserId: ctx.userId,
			targetRole: target.role,
			targetUserId,
		})
	) {
		throw new ForbiddenError("Not allowed to remove this member");
	}

	const deleted = await deleteMembership(ctx, targetUserId, exec);
	if (!deleted) {
		throw new NotFoundError(`Member ${targetUserId} not found in household`);
	}
	return { ok: true as const };
}
