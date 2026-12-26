import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	type SubstitutionsResult,
	suggestMissingSubstitutions,
} from "../services/substitutions-service";

const substitutionsSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
	locale: z.enum(["en", "fr"]).optional().default("en"),
});

export const suggestMissingSubstitutionsFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => substitutionsSchema.parse(data))
	.handler(async ({ data }): Promise<SubstitutionsResult> => {
		const ctx = await requireHousehold(data.householdId);
		return suggestMissingSubstitutions(ctx, data.recipeId, data.locale);
	});
