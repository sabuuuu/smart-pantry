import { z } from "zod";

export const createHouseholdSchema = z.object({
	name: z.string().trim().min(1).max(60),
});

export const acceptInviteSchema = z.object({
	code: z.string().trim().min(6).max(20),
});

export const createInviteSchema = z.object({
	householdId: z.uuid(),
	email: z.email().trim().toLowerCase().nullish(),
	role: z.enum(["admin", "member"]),
});

const timeStringSchema = z
	.string()
	.regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:mm format");

export const getNotificationPreferencesSchema = z.object({
	householdId: z.uuid(),
});

export const updateNotificationPreferencesSchema = z.object({
	householdId: z.uuid(),
	digestEnabled: z.boolean().optional(),
	digestTime: timeStringSchema.optional(),
	timezone: z.string().trim().min(1).max(100).optional(),
	expiryAlertsEnabled: z.boolean().optional(),
	quietHoursEnabled: z.boolean().optional(),
	quietHoursStart: timeStringSchema.optional(),
	quietHoursEnd: timeStringSchema.optional(),
});

export type GetNotificationPreferencesInput = z.infer<
	typeof getNotificationPreferencesSchema
>;
export type UpdateNotificationPreferencesInput = z.infer<
	typeof updateNotificationPreferencesSchema
>;

export const getMembersSchema = z.object({
	householdId: z.uuid(),
});

export const updateMemberRoleSchema = z.object({
	householdId: z.uuid(),
	userId: z.uuid(),
	role: z.enum(["admin", "member"]),
});

export const removeMemberSchema = z.object({
	householdId: z.uuid(),
	userId: z.uuid(),
});

export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;
export type RemoveMemberInput = z.infer<typeof removeMemberSchema>;
