import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { importRecipeSchema } from "../schema";
import {
	type ImportRecipeResult,
	importRecipeFromUrl,
} from "../services/recipe-import-service";

export const importRecipeFromUrlFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => importRecipeSchema.parse(data))
	.handler(async ({ data }): Promise<ImportRecipeResult> => {
		const ctx = await requireHousehold(data.householdId);
		return importRecipeFromUrl(ctx, data.url);
	});
