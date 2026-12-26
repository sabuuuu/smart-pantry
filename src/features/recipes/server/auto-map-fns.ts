import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	type AutoMapResult,
	autoMapRecipeIngredients,
} from "../services/auto-map-service";

const autoMapSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
	locale: z.enum(["en", "fr"]).optional().default("en"),
});

export const autoMapRecipeIngredientsFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => autoMapSchema.parse(data))
	.handler(async ({ data }): Promise<AutoMapResult> => {
		const ctx = await requireHousehold(data.householdId);
		return autoMapRecipeIngredients(ctx, data.recipeId, data.locale);
	});
