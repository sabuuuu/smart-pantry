import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { suggestPantryRecipesSchema } from "../schema";
import {
	type SuggestPantryRecipesResult,
	suggestPantryRecipes,
} from "../services/pantry-ideas-service";

export const suggestPantryRecipesFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => suggestPantryRecipesSchema.parse(data))
	.handler(async ({ data }): Promise<SuggestPantryRecipesResult> => {
		const ctx = await requireHousehold(data.householdId);
		return suggestPantryRecipes(ctx, {
			maxMinutes: data.maxMinutes,
			prioritizeExpiring: data.prioritizeExpiring,
			locale: data.locale,
		});
	});
