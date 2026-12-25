import { createServerFn } from "@tanstack/react-start";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	getMembersSchema,
	removeMemberSchema,
	updateMemberRoleSchema,
} from "../schema";
import {
	changeMemberRole,
	type HouseholdMemberSummary,
	listHouseholdMembers,
	removeMember,
} from "../services/member-service";
import { requireHousehold } from "./require-household";

export const getMembersFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getMembersSchema.parse(data))
	.handler(async ({ data }): Promise<HouseholdMemberSummary[]> => {
		const ctx = await requireHousehold(data.householdId);
		return listHouseholdMembers(ctx);
	});

export const updateMemberRoleFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => updateMemberRoleSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await changeMemberRole(ctx, data.userId, data.role);
		return {
			userId: updated.userId,
			role: updated.role,
		};
	});

export const removeMemberFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => removeMemberSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return removeMember(ctx, data.userId);
	});
