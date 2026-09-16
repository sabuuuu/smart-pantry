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
