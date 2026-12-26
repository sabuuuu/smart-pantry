import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { importRecipeSchema } from "../schema";
import {
	type ImportRecipeResult,
	importRecipeFromUrl,
} from "../services/recipe-import-service";
import { importRecipeFromText } from "../services/recipe-import-text";

const importRecipeTextSchema = z.object({
	householdId: z.string().uuid(),
	text: z.string().trim().min(20).max(10_000),
});

export const importRecipeFromUrlFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => importRecipeSchema.parse(data))
	.handler(async ({ data }): Promise<ImportRecipeResult> => {
		const ctx = await requireHousehold(data.householdId);
		return importRecipeFromUrl(ctx, data.url);
	});

export const importRecipeFromTextFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => importRecipeTextSchema.parse(data))
	.handler(async ({ data }): Promise<ImportRecipeResult> => {
		const ctx = await requireHousehold(data.householdId);
		return importRecipeFromText(ctx, data.text);
	});
