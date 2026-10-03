import { z } from "zod";

export const getMorningDigestSchema = z.object({
	householdId: z.string().uuid(),
	locale: z.enum(["en", "fr"]).optional(),
	maxRecipes: z.number().int().min(1).max(10).optional().default(3),
	maxExpiringDays: z.number().int().min(1).max(14).optional().default(3),
});

export type GetMorningDigestInput = z.infer<typeof getMorningDigestSchema>;
